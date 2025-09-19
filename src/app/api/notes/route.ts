import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json();

    if (typeof content !== "string") {
      return NextResponse.json({ error: "Invalid content" }, { status: 400 });
    }

    const note = await prisma.note.create({
      data: {
        content: content || "",
      },
    });

    return NextResponse.json({
      id: note.id,
      content: note.content,
      createdAt: note.createdAt,
    });
  } catch (error) {
    console.error("Error creating note:", error);
    return NextResponse.json(
      { error: "Failed to create note" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Number(searchParams.get("limit") ?? "20"), 20);

    const notes = await prisma.note.findMany({
      orderBy: {
        updatedAt: "desc",
      },
      take: limit,
      select: {
        id: true,
        content: true,
        updatedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    return NextResponse.json(
      { error: "Failed to fetch notes" },
      { status: 500 }
    );
  }
}
