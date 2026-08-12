"use client";

import { CheckCircle2, XCircle, AlertCircle, HelpCircle } from "lucide-react";

interface SpecItem {
  label: string;
  userValue: string | undefined;
  gameMin: string;
  gameRec: string;
  status: "excellent" | "good" | "poor" | "unknown";
}

interface SpecCompareProps {
  userDevice: {
    deviceType: string;
    gpu?: string;
    ram?: string;
    processor?: string;
    storage?: string;
  } | null;
  gameMinSpecs: Record<string, string>;
  gameRecSpecs: Record<string, string>;
}

const statusConfig = {
  excellent: {
    icon: CheckCircle2,
    label: "Exceeds recommended",
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
  },
  good: {
    icon: CheckCircle2,
    label: "Meets minimum",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/20",
  },
  poor: {
    icon: XCircle,
    label: "Below minimum",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
  },
  unknown: {
    icon: HelpCircle,
    label: "Unknown",
    color: "text-slate-400",
    bg: "bg-slate-500/10",
    border: "border-slate-500/20",
  },
};

function compareRam(user: string | undefined, min: string, rec: string): "excellent" | "good" | "poor" | "unknown" {
  if (!user) return "unknown";
  const ramToGb: Record<string, number> = {
    "512MB": 0.5, "1GB": 1, "2GB": 2, "4GB": 4, "6GB": 6,
    "8GB": 8, "12GB": 12, "16GB": 16, "32GB": 32, "32GB+": 32,
  };
  const u = ramToGb[user.toUpperCase()] ?? 4;
  const m = ramToGb[min.toUpperCase()] ?? 4;
  const r = ramToGb[rec.toUpperCase()] ?? 8;
  if (u < m) return "poor";
  if (u >= r) return "excellent";
  return "good";
}

export default function SpecCompare({ userDevice, gameMinSpecs, gameRecSpecs }: SpecCompareProps) {
  if (!userDevice) {
    return (
      <div className="glass rounded-xl p-6 text-center">
        <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
        <p className="text-slate-400 text-sm">
          Complete your device setup to see spec compatibility.
        </p>
      </div>
    );
  }

  if (userDevice.deviceType === "Mobile" || userDevice.deviceType === "Console") {
    return (
      <div className="glass rounded-xl p-6 text-center">
        <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
        <p className="text-slate-300 text-sm">
          This game is optimized for your{" "}
          <span className="text-white font-medium">{userDevice.deviceType}</span>.
        </p>
      </div>
    );
  }

  const ramStatus = compareRam(userDevice.ram, gameMinSpecs.ram, gameRecSpecs.ram);

  const specs: SpecItem[] = [
    {
      label: "GPU",
      userValue: userDevice.gpu,
      gameMin: gameMinSpecs.gpu,
      gameRec: gameRecSpecs.gpu,
      status: userDevice.gpu ? "good" : "unknown",
    },
    {
      label: "RAM",
      userValue: userDevice.ram,
      gameMin: gameMinSpecs.ram,
      gameRec: gameRecSpecs.ram,
      status: ramStatus,
    },
    {
      label: "Processor",
      userValue: userDevice.processor,
      gameMin: gameMinSpecs.processor,
      gameRec: gameRecSpecs.processor,
      status: userDevice.processor ? "good" : "unknown",
    },
    {
      label: "Storage",
      userValue: userDevice.storage,
      gameMin: gameMinSpecs.storage,
      gameRec: gameRecSpecs.storage,
      status: userDevice.storage ? "good" : "unknown",
    },
  ];

  return (
    <div className="glass rounded-xl overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-4 gap-0 text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 border-b border-white/5">
        <span>Component</span>
        <span>Your Specs</span>
        <span>Minimum</span>
        <span>Recommended</span>
      </div>

      {/* Rows */}
      {specs.map((spec) => {
        const cfg = statusConfig[spec.status];
        const Icon = cfg.icon;

        return (
          <div
            key={spec.label}
            className={`grid grid-cols-4 gap-0 px-4 py-3.5 border-b border-white/5 last:border-0 ${cfg.bg} transition-colors`}
          >
            <div className="flex items-center gap-2">
              <Icon className={`w-4 h-4 ${cfg.color} shrink-0`} />
              <span className="text-sm font-medium text-slate-300">{spec.label}</span>
            </div>
            <span className={`text-sm font-semibold ${cfg.color} self-center`}>
              {spec.userValue ?? "—"}
            </span>
            <span className="text-sm text-slate-400 self-center truncate pr-2">
              {spec.gameMin}
            </span>
            <span className="text-sm text-slate-300 self-center truncate">
              {spec.gameRec}
            </span>
          </div>
        );
      })}
    </div>
  );
}
