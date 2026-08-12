import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DeviceProfile {
  deviceType: "PC" | "Laptop" | "Mobile" | "Console" | null;
  gpu?: string;
  ram?: string;
  processor?: string;
  storage?: string;
  os?: string;
  deviceTier?: string;
}

interface Preferences {
  genres: string[];
  playMode: "online" | "offline" | "both";
  sessionLength: string;
}

interface GameStore {
  deviceProfile: DeviceProfile;
  preferences: Preferences;
  currentPage: number;
  setDeviceProfile: (profile: DeviceProfile) => void;
  setPreferences: (prefs: Preferences) => void;
  setCurrentPage: (page: number) => void;
  reset: () => void;
}

const defaultDevice: DeviceProfile = { deviceType: null };
const defaultPrefs: Preferences = { genres: [], playMode: "both", sessionLength: "any" };

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      deviceProfile: defaultDevice,
      preferences: defaultPrefs,
      currentPage: 1,
      setDeviceProfile: (profile) => set({ deviceProfile: profile }),
      setPreferences: (prefs) => set({ preferences: prefs }),
      setCurrentPage: (page) => set({ currentPage: page }),
      reset: () =>
        set({ deviceProfile: defaultDevice, preferences: defaultPrefs, currentPage: 1 }),
    }),
    { name: "gamingpro-game-store" }
  )
);
