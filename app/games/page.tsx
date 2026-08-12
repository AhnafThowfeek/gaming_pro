"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Gamepad2, ChevronDown, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import GameCard from "@/components/GameCard";
import SkeletonCard from "@/components/SkeletonCard";
import { useGameStore } from "@/store/useGameStore";
import { checkSpecCompatibility } from "@/lib/filtering";

interface Game {
  id: string;
  title: string;
  description: string;
  genres: string[];
  rating: string;
  platforms: string[];
  minSpecs: { gpu: string; ram: string; processor: string; storage: string };
  recSpecs: { gpu: string; ram: string; processor: string; storage: string };
  thumbnailUrl: string;
  videoUrl?: string | null;
  price: number;
  playMode: string;
  publisher: string;
  releaseYear: number;
}

const GENRE_OPTIONS = [
  "Action", "Adventure", "Puzzle", "Strategy", "Casual",
  "Horror", "Sports", "Racing", "RPG", "Simulation", "Sandbox", "Shooter",
];

export default function GamesPage() {
  const { deviceProfile, preferences } = useGameStore();
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterGenres, setFilterGenres] = useState<string[]>(preferences.genres ?? []);
  const [filterPlayMode, setFilterPlayMode] = useState<string>(preferences.playMode ?? "both");
  const [showFilters, setShowFilters] = useState(false);

  const fetchGames = useCallback(
    async (pageNum: number, replace = false) => {
      try {
        const params = new URLSearchParams({
          page: String(pageNum),
          ...(filterGenres.length > 0 && { genres: filterGenres.join(",") }),
          ...(filterPlayMode !== "both" && { playMode: filterPlayMode }),
          ...(deviceProfile.deviceType && { platform: deviceProfile.deviceType }),
        });

        const res = await fetch(`/api/games?${params}`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch games");

        const data = await res.json();

        // Enhance games with spec compatibility
        const enhanced = data.games.map((game: Game) => ({
          ...game,
          specMatch: checkSpecCompatibility(
            deviceProfile.deviceType ? { deviceType: deviceProfile.deviceType, gpu: deviceProfile.gpu, ram: deviceProfile.ram } : null,
            game.minSpecs,
            game.recSpecs
          ),
        }));

        setGames((prev) => (replace ? enhanced : [...prev, ...enhanced]));
        setHasMore(data.hasMore);
        setTotal(data.total);
        setPage(pageNum);
      } catch (err) {
        setError("Failed to load games. Please try again.");
      }
    },
    [filterGenres, filterPlayMode, deviceProfile]
  );

  useEffect(() => {
    setIsLoading(true);
    setError("");
    fetchGames(1, true).finally(() => setIsLoading(false));
  }, [filterGenres, filterPlayMode]);

  const loadMore = async () => {
    setIsLoadingMore(true);
    await fetchGames(page + 1, false);
    setIsLoadingMore(false);
  };

  // Client-side search filter
  const displayed = searchQuery
    ? games.filter(
        (g) =>
          g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          g.genres.some((genre) => genre.toLowerCase().includes(searchQuery.toLowerCase())) ||
          g.publisher.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : games;

  const toggleGenre = (genre: string) => {
    setFilterGenres((g) =>
      g.includes(genre) ? g.filter((x) => x !== genre) : [...g, genre]
    );
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <Navbar />

      <div className="pt-24 pb-16 px-4 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1
            className="text-3xl font-black text-white mb-1"
            style={{ fontFamily: "Orbitron, monospace" }}
          >
            Game <span className="gradient-text">Discovery</span>
          </h1>
          <p className="text-slate-400 text-sm">
            {total > 0
              ? `${total} games matched your profile`
              : "Discover games tailored for your setup"}
          </p>
        </motion.div>

        {/* Search + Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              id="game-search"
              type="search"
              placeholder="Search games, genres, publishers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10 w-full"
            />
          </div>

          {/* Play Mode quick filter */}
          <div className="flex gap-2">
            {[
              { value: "both", label: "All" },
              { value: "online", label: "Online" },
              { value: "offline", label: "Offline" },
            ].map(({ value, label }) => (
              <button
                key={value}
                id={`filter-mode-${value}`}
                onClick={() => setFilterPlayMode(value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all whitespace-nowrap ${
                  filterPlayMode === value
                    ? "border-purple-500 bg-purple-500/20 text-purple-300"
                    : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
                }`}
              >
                {label}
              </button>
            ))}

            {/* Genre filter toggle */}
            <button
              id="btn-toggle-filters"
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all flex items-center gap-1.5 ${
                showFilters || filterGenres.length > 0
                  ? "border-cyan-500 bg-cyan-500/20 text-cyan-300"
                  : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Genres
              {filterGenres.length > 0 && (
                <span className="ml-1 w-4 h-4 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center">
                  {filterGenres.length}
                </span>
              )}
            </button>
          </div>
        </motion.div>

        {/* Genre Chips */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-xl p-4 mb-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-400 font-medium">Filter by Genre</span>
              {filterGenres.length > 0 && (
                <button
                  onClick={() => setFilterGenres([])}
                  className="text-xs text-slate-500 hover:text-white flex items-center gap-1"
                  id="btn-clear-genres"
                >
                  <X className="w-3 h-3" /> Clear all
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {GENRE_OPTIONS.map((genre) => (
                <button
                  key={genre}
                  id={`genre-filter-${genre.toLowerCase()}`}
                  onClick={() => toggleGenre(genre)}
                  className={`genre-chip ${filterGenres.includes(genre) ? "selected" : ""}`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={() => { setIsLoading(true); fetchGames(1, true).finally(() => setIsLoading(false)); }}
              className="btn-secondary"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Games Grid */}
        {!error && (
          <>
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : displayed.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <Gamepad2 className="w-16 h-16 text-slate-700 mx-auto mb-4" strokeWidth={1} />
                <h3 className="text-xl font-semibold text-slate-400 mb-2">No games found</h3>
                <p className="text-slate-600 text-sm mb-4">
                  {searchQuery ? "Try a different search term." : "Adjust your genre or mode filters."}
                </p>
                <button onClick={() => { setFilterGenres([]); setSearchQuery(""); }} className="btn-secondary">
                  Clear Filters
                </button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {displayed.map((game, i) => (
                  <GameCard key={game.id} game={game as any} index={i} />
                ))}
              </div>
            )}

            {/* Load More */}
            {hasMore && !isLoading && !searchQuery && (
              <div className="text-center mt-10">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={loadMore}
                  disabled={isLoadingMore}
                  id="btn-load-more"
                  className="btn-primary inline-flex items-center gap-2"
                  style={{ opacity: isLoadingMore ? 0.7 : 1 }}
                >
                  {isLoadingMore ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" /> Show More Games
                    </>
                  )}
                </motion.button>
                <p className="text-slate-600 text-xs mt-3">
                  Showing {displayed.length} of {total} games
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
