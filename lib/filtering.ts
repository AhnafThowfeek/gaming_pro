export type ContentRating = "teen" | "adult";

// RAM in GB for comparison
const RAM_ORDER: Record<string, number> = {
  "512MB": 0.5,
  "1GB": 1,
  "2GB": 2,
  "4GB": 4,
  "6GB": 6,
  "8GB": 8,
  "12GB": 12,
  "16GB": 16,
  "32GB": 32,
  "32GB+": 32,
};

// GPU tiers (higher = better)
const GPU_TIER: Record<string, number> = {
  // Intel integrated
  "intel hd 2000": 1,
  "intel hd 3000": 2,
  "intel hd 4000": 3,
  "intel hd 520": 4,
  "intel hd 620": 5,
  // Entry NVIDIA
  "gtx 460": 6,
  "gtx 760": 7,
  "gtx 960": 8,
  "gtx 1050": 9,
  "gtx 1050 ti": 10,
  "gtx 1060": 11,
  "gtx 1060 6gb": 12,
  "gtx 1070": 13,
  "gtx 1080": 14,
  "rtx 2060": 15,
  "rtx 2060 super": 16,
  "rtx 2070": 17,
  "rtx 2080": 18,
  "rtx 3070": 19,
  "rtx 3080": 20,
  "rtx 4060": 21,
  "rtx 4070": 22,
  "rtx 4080": 23,
  "rtx 4090": 24,
  // AMD
  "rx 570": 9,
  "rx 580": 11,
  "rx 5700": 15,
  "rx 6600": 16,
  "rx 6700": 18,
  "rx 6800": 20,
  "rx 7600": 19,
  "rx 7900": 22,
  // Mobile tiers treated as mid
  "adreno 200": 3,
  "adreno 305": 4,
  "adreno 400": 5,
  "adreno 306": 5,
  "adreno 530": 7,
  "adreno 640": 9,
};

export function getRatingAllowlist(contentRating: string): string[] {
  if (contentRating === "adult") {
    return ["E", "E10+", "T", "M"];
  }
  return ["E", "E10+", "T"];
}

function getGpuTier(gpu: string): number {
  const normalized = gpu.toLowerCase().trim();
  // Try exact match
  if (GPU_TIER[normalized] !== undefined) return GPU_TIER[normalized];
  // Try partial match
  for (const [key, tier] of Object.entries(GPU_TIER)) {
    if (normalized.includes(key) || key.includes(normalized)) return tier;
  }
  return 5; // default mid-tier if unknown
}

function getRamGb(ram: string): number {
  const normalized = ram.toUpperCase().trim();
  return RAM_ORDER[normalized] ?? 4;
}

export type SpecMatchResult = "excellent" | "good" | "poor" | "unknown";

export function checkSpecCompatibility(
  userDevice: { deviceType: string; gpu?: string; ram?: string } | null,
  gameMinSpecs: { gpu: string; ram: string },
  gameRecSpecs: { gpu: string; ram: string }
): SpecMatchResult {
  if (!userDevice) return "unknown";
  if (userDevice.deviceType === "Mobile" || userDevice.deviceType === "Console")
    return "good";

  const userGpuTier = getGpuTier(userDevice.gpu ?? "GTX 1060");
  const userRamGb = getRamGb(userDevice.ram ?? "8GB");

  const minGpuTier = getGpuTier(gameMinSpecs.gpu);
  const recGpuTier = getGpuTier(gameRecSpecs.gpu);
  const minRamGb = getRamGb(gameMinSpecs.ram);
  const recRamGb = getRamGb(gameRecSpecs.ram);

  const gpuOk = userGpuTier >= minGpuTier;
  const ramOk = userRamGb >= minRamGb;
  const gpuRec = userGpuTier >= recGpuTier;
  const ramRec = userRamGb >= recRamGb;

  if (!gpuOk || !ramOk) return "poor";
  if (gpuRec && ramRec) return "excellent";
  return "good";
}
