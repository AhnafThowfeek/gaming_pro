"use client";

import { useState, useEffect, use } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft, Star, Download, ExternalLink, Monitor,
  Smartphone, Gamepad, Wifi, WifiOff, Globe, Calendar, Building2, Tag
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RatingBadge from "@/components/RatingBadge";
import SpecCompare from "@/components/SpecCompare";
import Carousel from "@/components/Carousel";
import GameCard from "@/components/GameCard";
import VideoPlayer from "@/components/VideoPlayer";
import { useGameStore } from "@/store/useGameStore";
import { checkSpecCompatibility } from "@/lib/filtering";

interface Game {
  id: string;
  title: string;
  description: string;
  genres: string[];
  rating: string;
  platforms: string[];
  minSpecs: Record<string, string>;
  recSpecs: Record<string, string>;
  thumbnailUrl: string;
  videoUrl?: string | null;
  screenshots: string[];
  price: number;
  purchaseUrl?: string | null;
  downloadUrl?: string | null;
  playMode: string;
  publisher: string;
  releaseYear: number;
  isFeatured: boolean;
}

const platformIcons: Record<string, React.ComponentType<any>> = {
  PC: Monitor,
  Laptop: Monitor,
  Mobile: Smartphone,
  Console: Gamepad,
};

export default function GameDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { deviceProfile } = useGameStore();
  const [game, setGame] = useState<Game | null>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchGame = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/games/${id}`, {
          credentials: "include",
        });
        if (res.status === 403) {
          setError("This content is not available for your account.");
          return;
        }
        if (!res.ok) {
          setError("Game not found.");
          return;
        }
        const data = await res.json();
        setGame(data.game);
        setRelated(
          data.related.map((g: any) => ({
            ...g,
            specMatch: checkSpecCompatibility(
              deviceProfile.deviceType ? { deviceType: deviceProfile.deviceType, gpu: deviceProfile.gpu, ram: deviceProfile.ram } : null,
              g.minSpecs,
              g.recSpecs
            ),
          }))
        );
      } catch {
        setError("Failed to load game details.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchGame();
  }, [id, deviceProfile]);

  const specMatch = game
    ? checkSpecCompatibility(
        deviceProfile.deviceType
          ? { deviceType: deviceProfile.deviceType, gpu: deviceProfile.gpu, ram: deviceProfile.ram }
          : null,
        game.minSpecs as { gpu: string; ram: string },
        game.recSpecs as { gpu: string; ram: string }
      )
    : "unknown";

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
        <Navbar />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Loading game details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
        <Navbar />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-red-400 mb-4">{error || "Game not found"}</p>
            <button onClick={() => router.back()} className="btn-secondary">
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isFree = game.price === 0;
  const playModeLabel =
    game.playMode === "both" ? "Online / Offline" : game.playMode.charAt(0).toUpperCase() + game.playMode.slice(1);
  const playModeIcon = game.playMode === "online" ? Wifi : game.playMode === "offline" ? WifiOff : Globe;
  const PlayModeIcon = playModeIcon;

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <Navbar />

      <div className="pt-20">
        {/* Hero Section */}
        <div className="relative h-72 sm:h-96 overflow-hidden">
          {game.videoUrl ? (
            <VideoPlayer
              src={game.videoUrl}
              poster={game.thumbnailUrl}
              className="absolute inset-0 w-full h-full"
              autoPlay
              muted
            />
          ) : (
            <Image
              src={game.thumbnailUrl}
              alt={game.title}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
          )}

          {/* Heavy gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#06060f] via-[#06060f]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06060f]/60 to-transparent" />

          {/* Back button */}
          <div className="absolute top-6 left-4 sm:left-8">
            <button
              id="btn-back"
              onClick={() => router.back()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg glass text-slate-300 hover:text-white border border-white/20 hover:border-white/30 transition-all text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          </div>

          {/* Hero content overlay */}
          <div className="absolute bottom-6 left-4 sm:left-8 right-4 sm:right-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-end gap-4"
            >
              <div className="flex-1 min-w-0">
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <RatingBadge rating={game.rating} size="md" />
                  {isFree && (
                    <span className="text-sm px-3 py-1 rounded-full bg-green-500/20 text-green-400 border border-green-500/30 font-semibold">
                      FREE
                    </span>
                  )}
                  {specMatch === "excellent" && (
                    <span className="text-sm px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      ✓ Recommended for your device
                    </span>
                  )}
                </div>

                <h1
                  className="text-3xl sm:text-4xl font-black text-white leading-tight mb-2 truncate"
                  style={{ fontFamily: "Orbitron, monospace" }}
                >
                  {game.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" /> {game.publisher}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> {game.releaseYear}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <PlayModeIcon className="w-3.5 h-3.5" /> {playModeLabel}
                  </span>
                </div>
              </div>

              {/* Price + CTA */}
              <div className="shrink-0">
                {isFree ? (
                  <a
                    id="btn-download"
                    href={game.downloadUrl ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex items-center gap-2"
                  >
                    <span className="flex items-center gap-2">
                      <Download className="w-4 h-4" /> Download Free
                    </span>
                  </a>
                ) : (
                  <a
                    id="btn-buy"
                    href={game.purchaseUrl ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex items-center gap-2"
                  >
                    <span className="flex items-center gap-2">
                      <ExternalLink className="w-4 h-4" />
                      Buy — ${game.price.toFixed(2)}
                    </span>
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Genres */}
              <div className="flex flex-wrap gap-2">
                {game.genres.map((genre) => (
                  <span
                    key={genre}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full glass text-sm text-slate-300 border border-white/10"
                  >
                    <Tag className="w-3 h-3 text-purple-400" /> {genre}
                  </span>
                ))}
              </div>

              {/* Description */}
              <div>
                <h2
                  className="text-lg font-bold text-white mb-3"
                  style={{ fontFamily: "Orbitron, monospace" }}
                >
                  About This Game
                </h2>
                <p className="text-slate-300 leading-relaxed">{game.description}</p>
              </div>

              {/* Screenshots */}
              {game.screenshots.length > 0 && (
                <div>
                  <h2
                    className="text-lg font-bold text-white mb-4"
                    style={{ fontFamily: "Orbitron, monospace" }}
                  >
                    Screenshots
                  </h2>
                  <Carousel images={game.screenshots} title={game.title} />
                </div>
              )}

              {/* Spec Comparison */}
              <div>
                <h2
                  className="text-lg font-bold text-white mb-4"
                  style={{ fontFamily: "Orbitron, monospace" }}
                >
                  System Requirements
                </h2>
                <SpecCompare
                  userDevice={
                    deviceProfile.deviceType
                      ? {
                          deviceType: deviceProfile.deviceType,
                          gpu: deviceProfile.gpu,
                          ram: deviceProfile.ram,
                          processor: deviceProfile.processor,
                          storage: deviceProfile.storage,
                        }
                      : null
                  }
                  gameMinSpecs={game.minSpecs}
                  gameRecSpecs={game.recSpecs}
                />
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              {/* Game Info Card */}
              <div className="glass rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
                  Game Info
                </h3>

                <div className="space-y-3 text-sm">
                  {/* Rating */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">ESRB Rating</span>
                    <RatingBadge rating={game.rating} size="md" />
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Price</span>
                    <span className={`font-semibold ${isFree ? "text-green-400" : "text-white"}`}>
                      {isFree ? "Free to Play" : `$${game.price.toFixed(2)}`}
                    </span>
                  </div>

                  {/* Play Mode */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Play Mode</span>
                    <span className="text-white capitalize flex items-center gap-1.5">
                      <PlayModeIcon className="w-3.5 h-3.5 text-cyan-400" />
                      {playModeLabel}
                    </span>
                  </div>

                  {/* Release Year */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Released</span>
                    <span className="text-white">{game.releaseYear}</span>
                  </div>

                  {/* Publisher */}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Publisher</span>
                    <span className="text-white text-right max-w-32 truncate">{game.publisher}</span>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4">
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Platforms
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {game.platforms.map((platform) => {
                      const Icon = platformIcons[platform] ?? Monitor;
                      return (
                        <span
                          key={platform}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg glass text-xs text-slate-300 border border-white/10"
                        >
                          <Icon className="w-3.5 h-3.5 text-purple-400" />
                          {platform}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* CTA */}
                <div className="pt-2">
                  {isFree ? (
                    <a
                      href={game.downloadUrl ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      id="sidebar-btn-download"
                      className="btn-primary w-full block text-center"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Download className="w-4 h-4" /> Download Free
                      </span>
                    </a>
                  ) : (
                    <a
                      href={game.purchaseUrl ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      id="sidebar-btn-buy"
                      className="btn-primary w-full block text-center"
                    >
                      <span className="flex items-center justify-center gap-2">
                        <ExternalLink className="w-4 h-4" />
                        Buy for ${game.price.toFixed(2)}
                      </span>
                    </a>
                  )}
                </div>
              </div>

              {/* Spec match summary */}
              {deviceProfile.deviceType && (
                <div
                  className={`rounded-2xl p-4 border text-sm ${
                    specMatch === "excellent"
                      ? "bg-green-500/10 border-green-500/20"
                      : specMatch === "good"
                      ? "bg-yellow-500/10 border-yellow-500/20"
                      : specMatch === "poor"
                      ? "bg-red-500/10 border-red-500/20"
                      : "bg-slate-500/10 border-slate-500/20"
                  }`}
                >
                  <div
                    className={`font-semibold mb-1 ${
                      specMatch === "excellent"
                        ? "text-green-400"
                        : specMatch === "good"
                        ? "text-yellow-400"
                        : specMatch === "poor"
                        ? "text-red-400"
                        : "text-slate-400"
                    }`}
                  >
                    {specMatch === "excellent"
                      ? "✓ Your device exceeds recommended specs"
                      : specMatch === "good"
                      ? "~ Your device meets minimum requirements"
                      : specMatch === "poor"
                      ? "✗ Your device may struggle with this game"
                      : "? Compatibility unknown"}
                  </div>
                  <p className="text-slate-500 text-xs">
                    {specMatch === "excellent"
                      ? "Expect smooth performance at high settings."
                      : specMatch === "good"
                      ? "Should run, but consider lowering settings."
                      : specMatch === "poor"
                      ? "Hardware upgrade may be needed for best experience."
                      : "Update your device profile for accurate results."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Related Games */}
          {related.length > 0 && (
            <div className="mt-16">
              <h2
                className="text-xl font-black text-white mb-6"
                style={{ fontFamily: "Orbitron, monospace" }}
              >
                You Might Also <span className="gradient-text">Like</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {related.map((g, i) => (
                  <GameCard key={g.id} game={g} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
