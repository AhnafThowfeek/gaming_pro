"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Monitor, Laptop, Smartphone, Gamepad, 
  Zap, ChevronRight, ChevronLeft,
  Wifi, WifiOff, Clock, Globe,
  Swords, Map, Brain, Target, Coffee, Ghost, Trophy, Car, Scroll, Building, Layers, Cpu, HardDrive, MemoryStick
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { useGameStore } from "@/store/useGameStore";

type DeviceType = "PC" | "Laptop" | "Mobile" | "Console";

const GENRES = [
  { id: "Action", icon: Swords, color: "text-red-400" },
  { id: "Adventure", icon: Map, color: "text-orange-400" },
  { id: "Puzzle", icon: Brain, color: "text-blue-400" },
  { id: "Strategy", icon: Target, color: "text-indigo-400" },
  { id: "Casual", icon: Coffee, color: "text-yellow-400" },
  { id: "Horror", icon: Ghost, color: "text-purple-400" },
  { id: "Sports", icon: Trophy, color: "text-green-400" },
  { id: "Racing", icon: Car, color: "text-cyan-400" },
  { id: "RPG", icon: Scroll, color: "text-pink-400" },
  { id: "Simulation", icon: Building, color: "text-teal-400" },
  { id: "Sandbox", icon: Layers, color: "text-amber-400" },
  { id: "Shooter", icon: Target, color: "text-rose-400" },
];

const GPU_OPTIONS = [
  "GTX 1060", "GTX 1070", "GTX 1080",
  "RTX 2060", "RTX 2070", "RTX 2080",
  "RTX 3060", "RTX 3070", "RTX 3080", "RTX 3090",
  "RTX 4060", "RTX 4070", "RTX 4080", "RTX 4090",
  "RX 5700", "RX 6600", "RX 6700", "RX 6800", "RX 7600", "RX 7900",
  "Intel HD 4000", "Intel HD 620", "Intel Iris Xe",
];

const RAM_OPTIONS = ["2GB", "4GB", "6GB", "8GB", "12GB", "16GB", "32GB+"];

const PROCESSOR_OPTIONS = [
  "Intel Core i3", "Intel Core i5", "Intel Core i7", "Intel Core i9",
  "AMD Ryzen 3", "AMD Ryzen 5", "AMD Ryzen 7", "AMD Ryzen 9",
  "Apple M1", "Apple M2", "Apple M3",
];

export default function SetupPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { setDeviceProfile, setPreferences } = useGameStore();

  const [step, setStep] = useState<"device" | "prefs">("device");
  const [deviceType, setDeviceType] = useState<DeviceType | null>(null);
  const [gpu, setGpu] = useState("");
  const [ram, setRam] = useState("8GB");
  const [processor, setProcessor] = useState("");
  const [storage, setStorage] = useState<"HDD" | "SSD">("SSD");
  const [os, setOs] = useState<"Android" | "iOS">("Android");
  const [deviceTier, setDeviceTier] = useState<"budget" | "mid" | "flagship">("mid");

  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [playMode, setPlayMode] = useState<"online" | "offline" | "both">("both");
  const [sessionLength, setSessionLength] = useState<"quick" | "long" | "any">("any");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleGenre = (genre: string) => {
    setSelectedGenres((g) =>
      g.includes(genre) ? g.filter((x) => x !== genre) : [...g, genre]
    );
  };

  const deviceCards = [
    { type: "PC" as DeviceType, icon: Monitor, label: "PC", desc: "Desktop computer" },
    { type: "Laptop" as DeviceType, icon: Laptop, label: "Laptop", desc: "Portable gaming" },
    { type: "Mobile" as DeviceType, icon: Smartphone, label: "Mobile", desc: "iOS or Android" },
    { type: "Console" as DeviceType, icon: Gamepad, label: "Console", desc: "PS5, Xbox, Switch" },
  ];

  const handleSubmit = async () => {
    if (!deviceType) {
      setError("Please select a device type.");
      return;
    }
    if (selectedGenres.length === 0) {
      setError("Please select at least one genre.");
      return;
    }
    setIsLoading(true);
    setError("");

    const deviceData = {
      deviceType,
      ...(deviceType === "PC" || deviceType === "Laptop"
        ? { gpu, ram, processor, storage }
        : {}),
      ...(deviceType === "Mobile" ? { os, deviceTier } : {}),
      genres: selectedGenres,
      playMode,
      sessionLength,
    };

    // Save to Zustand store
    setDeviceProfile({ deviceType, gpu, ram, processor, storage, os, deviceTier });
    setPreferences({ genres: selectedGenres, playMode, sessionLength });

    // Save to DB
    try {
      const res = await fetch("/api/user/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deviceData),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to save setup");
        return;
      }

      router.push("/games");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const stepDots = [
    { id: "login", label: "Account", done: true },
    { id: "device", label: "Device", active: step === "device" || step === "prefs", done: step === "prefs" },
    { id: "prefs", label: "Preferences", active: step === "prefs", done: false },
    { id: "games", label: "Discover", done: false },
  ];

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <Navbar />

      <div className="pt-24 pb-16 px-4 max-w-5xl mx-auto">
        {/* Progress */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-3 mb-10"
        >
          {stepDots.map((dot, i) => (
            <div key={dot.id} className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex items-center justify-center rounded-full text-xs font-bold w-8 h-8 border transition-all duration-300 ${
                    dot.done
                      ? "bg-green-500 border-green-500 text-white"
                      : dot.active
                      ? "border-purple-500 bg-purple-500/20 text-purple-300 animate-pulse-glow"
                      : "border-white/20 bg-white/5 text-slate-500"
                  }`}
                >
                  {dot.done ? "✓" : i + 1}
                </div>
                <span className={`text-xs hidden sm:block ${dot.active ? "text-purple-300" : dot.done ? "text-green-400" : "text-slate-600"}`}>
                  {dot.label}
                </span>
              </div>
              {i < stepDots.length - 1 && (
                <div
                  className={`w-12 h-px transition-colors ${dot.done ? "bg-green-500/50" : "bg-white/10"}`}
                />
              )}
            </div>
          ))}
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1
            className="text-3xl font-black text-white mb-2"
            style={{ fontFamily: "Orbitron, monospace" }}
          >
            {step === "device" ? (
              <>Your <span className="gradient-text">Device</span></>
            ) : (
              <>Your <span className="gradient-text">Preferences</span></>
            )}
          </h1>
          <p className="text-slate-400">
            {step === "device"
              ? "Tell us about your gaming hardware so we can match you with compatible titles."
              : "Choose the genres and play styles you enjoy most."}
          </p>
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {step === "device" ? (
            <motion.div
              key="device"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Device Type Selection */}
              <div className="glass rounded-2xl p-6 mb-6">
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                  Device Type
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {deviceCards.map(({ type, icon: Icon, label, desc }) => (
                    <button
                      key={type}
                      id={`device-${type.toLowerCase()}`}
                      onClick={() => setDeviceType(type)}
                      className={`device-card ${deviceType === type ? "selected" : ""}`}
                    >
                      <div className={`p-3 rounded-xl ${deviceType === type ? "bg-purple-500/20" : "bg-white/5"}`}>
                        <Icon
                          className={`w-8 h-8 ${deviceType === type ? "text-purple-400" : "text-slate-400"}`}
                          strokeWidth={1.5}
                        />
                      </div>
                      <span className={`text-sm font-semibold ${deviceType === type ? "text-white" : "text-slate-300"}`}>
                        {label}
                      </span>
                      <span className="text-xs text-slate-500 text-center">{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional spec fields */}
              <AnimatePresence>
                {(deviceType === "PC" || deviceType === "Laptop") && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="glass rounded-2xl p-6 mb-6 overflow-hidden"
                  >
                    <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-purple-400" /> Hardware Specs
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* GPU */}
                      <div>
                        <label htmlFor="gpu-select" className="block text-sm text-slate-300 mb-1.5 font-medium">
                          GPU (Graphics Card)
                        </label>
                        <select
                          id="gpu-select"
                          value={gpu}
                          onChange={(e) => setGpu(e.target.value)}
                          className="input-field"
                          style={{ appearance: "none" }}
                        >
                          <option value="">Select or type GPU...</option>
                          {GPU_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                        <input
                          type="text"
                          placeholder="Or type your GPU model"
                          value={gpu}
                          onChange={(e) => setGpu(e.target.value)}
                          className="input-field mt-2 text-sm"
                          id="gpu-input"
                        />
                      </div>

                      {/* RAM */}
                      <div>
                        <label htmlFor="ram-select" className="block text-sm text-slate-300 mb-1.5 font-medium flex items-center gap-1.5">
                          <MemoryStick className="w-3.5 h-3.5 text-cyan-400" /> RAM
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {RAM_OPTIONS.map((r) => (
                            <button
                              key={r}
                              id={`ram-${r.replace("+", "plus")}`}
                              type="button"
                              onClick={() => setRam(r)}
                              className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                                ram === r
                                  ? "border-cyan-500 bg-cyan-500/20 text-cyan-300"
                                  : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Processor */}
                      <div>
                        <label htmlFor="processor-select" className="block text-sm text-slate-300 mb-1.5 font-medium">
                          Processor (CPU)
                        </label>
                        <select
                          id="processor-select"
                          value={processor}
                          onChange={(e) => setProcessor(e.target.value)}
                          className="input-field"
                          style={{ appearance: "none" }}
                        >
                          <option value="">Select processor...</option>
                          {PROCESSOR_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>

                      {/* Storage */}
                      <div>
                        <label className="block text-sm text-slate-300 mb-1.5 font-medium flex items-center gap-1.5">
                          <HardDrive className="w-3.5 h-3.5 text-purple-400" /> Storage Type
                        </label>
                        <div className="flex gap-3">
                          {(["SSD", "HDD"] as const).map((s) => (
                            <button
                              key={s}
                              id={`storage-${s.toLowerCase()}`}
                              type="button"
                              onClick={() => setStorage(s)}
                              className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                                storage === s
                                  ? "border-purple-500 bg-purple-500/20 text-purple-300"
                                  : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
                              }`}
                            >
                              {s}
                              <div className="text-xs font-normal mt-0.5 opacity-70">
                                {s === "SSD" ? "Fast" : "Standard"}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {deviceType === "Mobile" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="glass rounded-2xl p-6 mb-6 overflow-hidden"
                  >
                    <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                      Mobile Details
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-slate-300 mb-1.5 font-medium">OS</label>
                        <div className="flex gap-3">
                          {(["Android", "iOS"] as const).map((o) => (
                            <button
                              key={o}
                              id={`os-${o.toLowerCase()}`}
                              type="button"
                              onClick={() => setOs(o)}
                              className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                                os === o
                                  ? "border-cyan-500 bg-cyan-500/20 text-cyan-300"
                                  : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
                              }`}
                            >
                              {o}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm text-slate-300 mb-1.5 font-medium">Device Tier</label>
                        <div className="flex gap-2">
                          {(["budget", "mid", "flagship"] as const).map((t) => (
                            <button
                              key={t}
                              id={`tier-${t}`}
                              type="button"
                              onClick={() => setDeviceTier(t)}
                              className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all capitalize ${
                                deviceTier === t
                                  ? "border-purple-500 bg-purple-500/20 text-purple-300"
                                  : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => deviceType && setStep("prefs")}
                  disabled={!deviceType}
                  id="btn-next-prefs"
                  className="btn-primary"
                  style={{ opacity: !deviceType ? 0.5 : 1 }}
                >
                  <span className="flex items-center gap-2">
                    Continue to Preferences <ChevronRight className="w-4 h-4" />
                  </span>
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="prefs"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Genre Selection */}
              <div className="glass rounded-2xl p-6 mb-6">
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Favorite Genres
                </h2>
                <p className="text-slate-500 text-xs mb-4">Select all that apply — we'll use these to find your ideal games</p>
                <div className="flex flex-wrap gap-2">
                  {GENRES.map(({ id, icon: Icon, color }) => (
                    <button
                      key={id}
                      id={`genre-${id.toLowerCase()}`}
                      type="button"
                      onClick={() => toggleGenre(id)}
                      className={`genre-chip ${selectedGenres.includes(id) ? "selected" : ""}`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${selectedGenres.includes(id) ? "text-purple-300" : color}`} />
                      {id}
                    </button>
                  ))}
                </div>
                {selectedGenres.length > 0 && (
                  <p className="text-purple-400 text-xs mt-3">
                    {selectedGenres.length} genre{selectedGenres.length !== 1 ? "s" : ""} selected
                  </p>
                )}
              </div>

              {/* Play Mode */}
              <div className="glass rounded-2xl p-6 mb-6">
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
                  Play Mode
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: "online", icon: Wifi, label: "Online", desc: "Multiplayer / internet required" },
                    { value: "offline", icon: WifiOff, label: "Offline", desc: "No internet needed" },
                    { value: "both", icon: Globe, label: "Both", desc: "Either works for me" },
                  ].map(({ value, icon: Icon, label, desc }) => (
                    <button
                      key={value}
                      id={`playmode-${value}`}
                      type="button"
                      onClick={() => setPlayMode(value as typeof playMode)}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                        playMode === value
                          ? "border-cyan-500 bg-cyan-500/10 text-cyan-300"
                          : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-300"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-semibold">{label}</span>
                      <span className="text-xs text-slate-500 text-center">{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Session Length */}
              <div className="glass rounded-2xl p-6 mb-6">
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-400" /> Preferred Session Length
                </h2>
                <div className="flex gap-3">
                  {[
                    { value: "quick", label: "Quick Sessions", desc: "Under 30 min" },
                    { value: "long", label: "Long Sessions", desc: "Hours at a time" },
                    { value: "any", label: "No Preference", desc: "Whatever the game needs" },
                  ].map(({ value, label, desc }) => (
                    <button
                      key={value}
                      id={`session-${value}`}
                      type="button"
                      onClick={() => setSessionLength(value as typeof sessionLength)}
                      className={`flex-1 py-3 px-3 rounded-xl text-sm border transition-all ${
                        sessionLength === value
                          ? "border-purple-500 bg-purple-500/15 text-purple-300"
                          : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20"
                      }`}
                    >
                      <div className="font-semibold">{label}</div>
                      <div className="text-xs opacity-60 mt-0.5">{desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setStep("device")}
                  className="btn-secondary flex items-center gap-2"
                  id="btn-back-device"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmit}
                  disabled={isLoading}
                  id="btn-find-games"
                  className="btn-primary"
                  style={{ opacity: isLoading ? 0.7 : 1 }}
                >
                  <span className="flex items-center gap-2">
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Finding Games...
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" /> Find My Games
                      </>
                    )}
                  </span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
