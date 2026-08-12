import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  email: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
  age: z
    .number()
    .int("Age must be a whole number")
    .min(3, "Age must be at least 3")
    .max(120, "Please enter a valid age"),
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const deviceSetupSchema = z.object({
  deviceType: z.enum(["PC", "Laptop", "Mobile", "Console"]),
  gpu: z.string().optional(),
  ram: z.string().optional(),
  processor: z.string().optional(),
  storage: z.string().optional(),
  os: z.string().optional(),
  deviceTier: z.string().optional(),
  genres: z.array(z.string()).min(1, "Select at least one genre"),
  playMode: z.enum(["online", "offline", "both"]),
  sessionLength: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type DeviceSetupInput = z.infer<typeof deviceSetupSchema>;
