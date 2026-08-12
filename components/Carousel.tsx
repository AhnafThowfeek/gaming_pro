"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

interface CarouselProps {
  images: string[];
  title: string;
}

export default function Carousel({ images, title }: CarouselProps) {
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (lightbox === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowLeft")
        setLightbox((c) => (c! === 0 ? images.length - 1 : c! - 1));
      if (e.key === "ArrowRight")
        setLightbox((c) => (c! === images.length - 1 ? 0 : c! + 1));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox, images.length]);

  return (
    <>
      {/* Main Carousel */}
      <div className="relative rounded-xl overflow-hidden group">
        <div className="relative aspect-video">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <Image
                src={images[current]}
                alt={`${title} screenshot ${current + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 70vw"
              />

              {/* Zoom indicator */}
              <button
                onClick={() => setLightbox(current)}
                className="absolute top-3 right-3 w-9 h-9 rounded-lg glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-white/20 hover:border-purple-500/50"
                aria-label="Open in lightbox"
              >
                <ZoomIn className="w-4 h-4 text-white" />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glass flex items-center justify-center border border-white/20 hover:border-purple-500/50 opacity-0 group-hover:opacity-100 transition-opacity z-10"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full glass flex items-center justify-center border border-white/20 hover:border-purple-500/50 opacity-0 group-hover:opacity-100 transition-opacity z-10"
              aria-label="Next screenshot"
            >
              <ChevronRight className="w-4 h-4 text-white" />
            </button>
          </>
        )}

        {/* Dots */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`transition-all duration-300 rounded-full ${
                  i === current
                    ? "w-5 h-1.5 bg-purple-400"
                    : "w-1.5 h-1.5 bg-white/30 hover:bg-white/60"
                }`}
                aria-label={`Go to screenshot ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`relative flex-shrink-0 w-20 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                i === current
                  ? "border-purple-500 opacity-100"
                  : "border-transparent opacity-50 hover:opacity-80"
              }`}
              aria-label={`View screenshot ${i + 1}`}
            >
              <Image
                src={img}
                alt={`Thumbnail ${i + 1}`}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lightbox-overlay"
            onClick={() => setLightbox(null)}
          >
            <div
              className="relative max-w-5xl max-h-[90vh] w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-video rounded-xl overflow-hidden">
                <Image
                  src={images[lightbox]}
                  alt={`${title} screenshot ${lightbox + 1}`}
                  fill
                  className="object-contain"
                  sizes="90vw"
                />
              </div>

              {/* Lightbox controls */}
              <button
                onClick={() => setLightbox(null)}
                className="absolute -top-4 -right-4 w-10 h-10 rounded-full glass flex items-center justify-center border border-white/20 hover:border-red-500/50 transition-all"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5 text-white" />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setLightbox((c) => (c! === 0 ? images.length - 1 : c! - 1))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center border border-white/20"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>
                  <button
                    onClick={() => setLightbox((c) => (c! === images.length - 1 ? 0 : c! + 1))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center border border-white/20"
                    aria-label="Next"
                  >
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </>
              )}

              <div className="text-center mt-3 text-slate-400 text-sm">
                {lightbox + 1} / {images.length}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
