import { NextRequest, NextResponse } from "next/server";
import { getPosts, createPost } from "@/lib/db";
import { CreatePostInput } from "@/lib/types";

export async function GET() {
  try {
    const posts = getPosts();
    return NextResponse.json({ posts });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch posts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreatePostInput = await request.json();

    // Validation
    if (!body.topic) {
      return NextResponse.json({ error: "topic is required" }, { status: 400 });
    }
    if (!body.platforms?.length) {
      return NextResponse.json(
        { error: "At least one platform is required" },
        { status: 400 }
      );
    }
    if (!body.scheduledAt) {
      return NextResponse.json(
        { error: "scheduledAt is required" },
        { status: 400 }
      );
    }
    if (new Date(body.scheduledAt) <= new Date()) {
      return NextResponse.json(
        { error: "scheduledAt must be in the future" },
        { status: 400 }
      );
    }
    if (!body.content || Object.keys(body.content).length === 0) {
      return NextResponse.json(
        { error: "content is required for at least one platform" },
        { status: 400 }
      );
    }

    const post = createPost(body);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const { deletePost } = await import("@/lib/db");
    const deleted = deletePost(id);

    if (!deleted) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
