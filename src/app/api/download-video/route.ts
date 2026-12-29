import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ALLOWED_HOST = "images-assets.nasa.gov";

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url");
  const rawName = req.nextUrl.searchParams.get("filename") || "nasa-space-video.mp4";

  if (!rawUrl) {
    return NextResponse.json({ error: "Missing video URL" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: "Invalid video URL" }, { status: 400 });
  }

  if (parsed.protocol !== "https:" || parsed.hostname !== ALLOWED_HOST) {
    return NextResponse.json(
      { error: "Only official NASA asset URLs are allowed." },
      { status: 403 }
    );
  }

  const safeFilename =
    rawName
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "nasa-space-video.mp4";
  const finalName = safeFilename.toLowerCase().endsWith(".mp4")
    ? safeFilename
    : `${safeFilename}.mp4`;

  try {
    const upstream = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(30000),
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `NASA video server returned ${upstream.status}` },
        { status: 502 }
      );
    }

    const headers = new Headers();
    headers.set("Content-Type", "video/mp4");
    headers.set("Content-Disposition", `attachment; filename="${finalName}"`);
    headers.set("Cache-Control", "public, max-age=3600");
    const contentLength = upstream.headers.get("content-length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to download NASA video.",
      },
      { status: 502 }
    );
  }
}
