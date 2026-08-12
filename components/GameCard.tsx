"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";
import RatingBadge from "./RatingBadge";
import { CheckCircle, Cpu } from "lucide-react";

interface Game {
  id: string;
  title: string;
  description: string;
  genres: string[];
  rating: string;
  platforms: string[];
  minSpecs: { gpu: string; ram: string; processor: string; storage: string };
  thumbnailUrl: string;
  videoUrl?: string | null;
  price: number;
  playMode: string;
  publisher: string;
  releaseYear: number;
  specMatch?: "excellent" | "good" | "poor" | "unknown";
}

interface GameCardProps {
  game: Game;
  index?: number;
}

export default function GameCard({ game, index = 0 }: GameCardProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current && game.videoUrl && !videoError) {
      videoRef.current.play().catch(() => setVideoError(true));
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const specBadgeConfig = {
    excellent: { label: "Perfect Match", color: "text-green-400 bg-green-500/15 border-green-500/30" },
    good: { label: "Compatible", color: "text-yellow-400 bg-yellow-500/15 border-yellow-500/30" },
    poor: { label: "Low Specs", color: "text-red-400 bg-red-500/15 border-red-500/30" },
    unknown: { label: "Check Specs", color: "text-slate-400 bg-slate-500/15 border-slate-500/30" },
  };

  const specInfo = game.specMatch ? specBadgeConfig[game.specMatch] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="game-card group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => router.push(`/games/${game.id}`)}
      style={{ perspective: "1000px" }}
      whileHover={{ scale: 1.02, rotateX: 1, rotateY: 1 }}
      role="article"
      aria-label={`${game.title} - ${game.rating} rated game`}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && router.push(`/games/${game.id}`)}
    >
      {/* Thumbnail / Video */}
      <div className="relative aspect-video overflow-hidden">
        {/* Thumbnail */}
        <Image
          src={game.thumbnailUrl}
          alt={`${game.title} thumbnail`}
          fill
          className={`object-cover transition-all duration-500 ${isHovered && !videoError && game.videoUrl ? "opacity-0" : "opacity-100"}`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Video overlay on hover */}
        {game.videoUrl && !videoError && (
          <video
            ref={videoRef}
            src={game.videoUrl}
            muted
            loop
            playsInline
            preload="none"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${isHovered ? "opacity-100" : "opacity-0"}`}
            onError={() => setVideoError(true)}
          />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06060f] via-transparent to-transparent opacity-80" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <RatingBadge rating={game.rating} size="sm" />
          {game.price === 0 && (
            <span className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30 font-medium">
              FREE
            </span>
          )}
        </div>

        {/* Spec match badge */}
        {specInfo && (
          <div className="absolute top-3 right-3">
            <span
              className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded border font-medium ${specInfo.color}`}
            >
              <Cpu className="w-3 h-3" />
              {specInfo.label}
            </span>
          </div>
        )}

        {/* Play mode indicator */}
        <div className="absolute bottom-3 right-3">
          <span className="text-xs px-2 py-0.5 rounded glass text-slate-300 border border-white/10 capitalize">
            {game.playMode === "both" ? "Online/Offline" : game.playMode}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 relative z-10">
        <h3
          className="font-bold text-white text-base mb-1 line-clamp-1 group-hover:text-purple-200 transition-colors"
          style={{ fontFamily: "Orbitron, monospace" }}
        >
          {game.title}
        </h3>

        <p className="text-slate-400 text-xs mb-3 line-clamp-2 leading-relaxed">
          {game.description}
        </p>

        {/* Genres */}
        <div className="flex flex-wrap gap-1 mb-3">
          {game.genres.slice(0, 3).map((genre) => (
            <span
              key={genre}
              className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20"
            >
              {genre}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <span className="text-xs text-slate-500">
            {game.publisher} · {game.releaseYear}
          </span>
          <span
            className={`text-sm font-semibold ${game.price === 0 ? "text-green-400" : "text-white"}`}
          >
            {game.price === 0 ? "Free" : `$${game.price.toFixed(2)}`}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
