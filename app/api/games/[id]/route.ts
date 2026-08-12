import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { getRatingAllowlist } from "@/lib/filtering";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    let contentRating = "teen";
    let isAuthenticated = false;

    const session = await auth();
    if (session?.user?.id) {
      contentRating = (session.user as any).contentRating ?? "teen";
      isAuthenticated = true;
    } else {
      const token = await getToken({
        req: request,
        secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
      });
      if (token) {
        contentRating = (token.contentRating as string) ?? "teen";
        isAuthenticated = true;
      }
    }

    if (!isAuthenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const allowedRatings = getRatingAllowlist(contentRating);


    const game = await prisma.game.findUnique({ where: { id } });

    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }

    // Server-side content rating enforcement
    if (!allowedRatings.includes(game.rating)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Fetch related games (same genre, same content rating, not the same game)
    const gameGenres: string[] = JSON.parse(game.genres);
    const allGames = await prisma.game.findMany({
      where: {
        rating: { in: allowedRatings },
        id: { not: id },
      },
    });

    const related = allGames
      .filter((g) => {
        const gGenres: string[] = JSON.parse(g.genres);
        return gGenres.some((gg) => gameGenres.includes(gg));
      })
      .slice(0, 6)
      .map((g) => ({
        ...g,
        genres: JSON.parse(g.genres),
        platforms: JSON.parse(g.platforms),
        minSpecs: JSON.parse(g.minSpecs),
        recSpecs: JSON.parse(g.recSpecs),
        screenshots: JSON.parse(g.screenshots),
      }));

    return NextResponse.json({
      game: {
        ...game,
        genres: JSON.parse(game.genres),
        platforms: JSON.parse(game.platforms),
        minSpecs: JSON.parse(game.minSpecs),
        recSpecs: JSON.parse(game.recSpecs),
        screenshots: JSON.parse(game.screenshots),
      },
      related,
    });
  } catch (error) {
    console.error("Game detail error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
