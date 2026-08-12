import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { getRatingAllowlist } from "@/lib/filtering";

export async function GET(request: NextRequest) {
  try {
    // Try auth() first; fall back to getToken for App Router client-side fetches
    let contentRating = "teen"; // safe default
    let isAuthenticated = false;

    const session = await auth();
    console.log("[games API] session:", session?.user?.id ?? "null");
    if (session?.user?.id) {
      contentRating = (session.user as any).contentRating ?? "teen";
      isAuthenticated = true;
    } else {
      // Fallback: read JWT directly from cookie
      const token = await getToken({
        req: request,
        secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
      });
      console.log("[games API] getToken:", token?.sub ?? "null", "cookieNames:", request.cookies.getAll().map(c => c.name));
      if (token) {
        contentRating = (token.contentRating as string) ?? "teen";
        isAuthenticated = true;
      }
    }

    if (!isAuthenticated) {
      console.log("[games API] UNAUTHORIZED - no session or token");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const allowedRatings = getRatingAllowlist(contentRating);

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = 10;
    const offset = (page - 1) * limit;

    const genresParam = searchParams.get("genres");
    const genres = genresParam ? genresParam.split(",").map((g) => g.trim()) : [];

    const playMode = searchParams.get("playMode") ?? "both";
    const platform = searchParams.get("platform") ?? "";

    const allGames = await prisma.game.findMany({
      where: {
        rating: { in: allowedRatings },
      },
    });

    let filtered = allGames;

    if (genres.length > 0) {
      filtered = filtered.filter((game) => {
        const gameGenres: string[] = JSON.parse(game.genres);
        return genres.some((g) =>
          gameGenres.some((gg) => gg.toLowerCase().includes(g.toLowerCase()))
        );
      });
    }

    if (playMode !== "both") {
      filtered = filtered.filter(
        (game) => game.playMode === playMode || game.playMode === "both"
      );
    }

    if (platform) {
      filtered = filtered.filter((game) => {
        const platforms: string[] = JSON.parse(game.platforms);
        return platforms.some(
          (p) => p.toLowerCase() === platform.toLowerCase()
        );
      });
    }

    const total = filtered.length;
    const paginated = filtered.slice(offset, offset + limit);

    const games = paginated.map((game) => ({
      ...game,
      genres: JSON.parse(game.genres),
      platforms: JSON.parse(game.platforms),
      minSpecs: JSON.parse(game.minSpecs),
      recSpecs: JSON.parse(game.recSpecs),
      screenshots: JSON.parse(game.screenshots),
    }));

    return NextResponse.json({
      games,
      total,
      page,
      hasMore: offset + limit < total,
    });
  } catch (error) {
    console.error("Games fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
