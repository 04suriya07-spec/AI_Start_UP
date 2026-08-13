import { NextResponse } from "next/server";
import { getDuePosts, updatePost } from "@/lib/db";
import { ScheduledPost } from "@/lib/types";

/**
 * Cron job endpoint — called every minute by Vercel cron.
 * In production, replace the console.log blocks with real API calls:
 * - Twitter: POST https://api.twitter.com/2/tweets
 * - Instagram: POST https://graph.facebook.com/v19.0/{ig-user-id}/media
 * - LinkedIn: POST https://api.linkedin.com/v2/ugcPosts
 * - Facebook: POST https://graph.facebook.com/v19.0/{page-id}/feed
 */

async function publishPost(post: ScheduledPost): Promise<{ success: boolean; error?: string }> {
  try {
    for (const platform of post.platforms) {
      const content = post.content[platform];
      if (!content) continue;

      // ─── Replace these blocks with real API calls ──────────────────────────
      if (platform === "twitter") {
        console.log(`[PUBLISH] Twitter | Post ID: ${post.id}`);
        console.log(`[PUBLISH] Content: ${content.slice(0, 100)}...`);
        // Real implementation:
        // const { data } = await twitterClient.v2.tweet(content);
      }

      if (platform === "instagram") {
        console.log(`[PUBLISH] Instagram | Post ID: ${post.id}`);
        console.log(`[PUBLISH] Content: ${content.slice(0, 100)}...`);
        // Real implementation:
        // const mediaRes = await fetch(`https://graph.facebook.com/v19.0/${IG_USER_ID}/media`, {
        //   method: 'POST',
        //   body: JSON.stringify({ caption: content, image_url: post.imageUrl, access_token: IG_TOKEN })
        // });
        // const { id: creationId } = await mediaRes.json();
        // await fetch(`https://graph.facebook.com/v19.0/${IG_USER_ID}/media_publish`, {
        //   method: 'POST',
        //   body: JSON.stringify({ creation_id: creationId, access_token: IG_TOKEN })
        // });
      }

      if (platform === "linkedin") {
        console.log(`[PUBLISH] LinkedIn | Post ID: ${post.id}`);
        console.log(`[PUBLISH] Content: ${content.slice(0, 100)}...`);
        // Real implementation:
        // await fetch('https://api.linkedin.com/v2/ugcPosts', {
        //   method: 'POST',
        //   headers: { Authorization: `Bearer ${LINKEDIN_TOKEN}`, 'Content-Type': 'application/json' },
        //   body: JSON.stringify({
        //     author: `urn:li:person:${LINKEDIN_PERSON_ID}`,
        //     lifecycleState: 'PUBLISHED',
        //     specificContent: {
        //       'com.linkedin.ugc.ShareContent': {
        //         shareCommentary: { text: content },
        //         shareMediaCategory: 'NONE'
        //       }
        //     },
        //     visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' }
        //   })
        // });
      }

      if (platform === "facebook") {
        console.log(`[PUBLISH] Facebook | Post ID: ${post.id}`);
        console.log(`[PUBLISH] Content: ${content.slice(0, 100)}...`);
        // Real implementation:
        // await fetch(`https://graph.facebook.com/v19.0/${FB_PAGE_ID}/feed`, {
        //   method: 'POST',
        //   body: JSON.stringify({ message: content, access_token: FB_PAGE_TOKEN })
        // });
      }
      // ──────────────────────────────────────────────────────────────────────
    }

    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown publish error";
    return { success: false, error: message };
  }
}

export async function GET() {
  try {
    const duePosts = getDuePosts();

    if (duePosts.length === 0) {
      return NextResponse.json({ message: "No posts due", published: 0 });
    }

    console.log(`[CRON] Processing ${duePosts.length} due posts...`);

    let published = 0;
    let failed = 0;
    const results: Array<{ id: string; status: string; error?: string }> = [];

    for (const post of duePosts) {
      const result = await publishPost(post);

      if (result.success) {
        updatePost(post.id, { status: "published" });
        published++;
        results.push({ id: post.id, status: "published" });
        console.log(`[CRON] Published post ${post.id}`);
      } else {
        updatePost(post.id, { status: "failed" });
        failed++;
        results.push({ id: post.id, status: "failed", error: result.error });
        console.error(`[CRON] Failed to publish post ${post.id}: ${result.error}`);
      }
    }

    return NextResponse.json({
      message: `Cron run complete`,
      published,
      failed,
      results,
    });
  } catch (error: unknown) {
    console.error("[CRON] Fatal error:", error);
    const message = error instanceof Error ? error.message : "Cron job failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
