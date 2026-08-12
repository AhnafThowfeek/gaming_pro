"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, User, Lock, Mail, Calendar, Gamepad2, AlertCircle, ChevronRight } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";

type Mode = "login" | "signup";

interface FormErrors {
  username?: string;
  email?: string;
  password?: string;
  age?: string;
  general?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    age: "",
  });

  const setField = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined, general: undefined }));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.username.trim()) {
      newErrors.username = "Username is required";
    } else if (form.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
      newErrors.username = "Only letters, numbers, and underscores allowed";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (mode === "signup" && form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (mode === "signup") {
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        newErrors.email = "Invalid email address";
      }
      const ageNum = parseInt(form.age);
      if (!form.age) {
        newErrors.age = "Age is required";
      } else if (isNaN(ageNum) || ageNum < 3 || ageNum > 120) {
        newErrors.age = "Please enter a valid age (3–120)";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      if (mode === "signup") {
        // Register
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: form.username,
            email: form.email || undefined,
            password: form.password,
            age: parseInt(form.age),
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setErrors({ general: data.error ?? "Registration failed" });
          return;
        }

        // Auto sign in after registration
        const signInResult = await signIn("credentials", {
          username: form.username,
          password: form.password,
          redirect: false,
        });

        if (signInResult?.ok) {
          router.push("/setup");
        } else {
          setErrors({ general: "Registration succeeded but login failed. Please sign in." });
        }
      } else {
        // Login
        const result = await signIn("credentials", {
          username: form.username,
          password: form.password,
          redirect: false,
        });

        if (result?.ok) {
          router.push("/games");
        } else {
          setErrors({ general: "Invalid username or password" });
        }
      }
    } catch {
      setErrors({ general: "Something went wrong. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const ageNum = parseInt(form.age);
  const ageValid = !isNaN(ageNum) && ageNum >= 3 && ageNum <= 120;
  const isAdult = ageValid && ageNum >= 18;
  const isTeen = ageValid && ageNum < 18;

  return (
    <div className="animated-gradient-bg min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <ParticleBackground />

      {/* Background decorative orbs */}
      <div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none"
        style={{ background: "rgba(124, 58, 237, 0.08)" }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none"
        style={{ background: "rgba(6, 182, 212, 0.06)" }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="relative">
              <Gamepad2 className="w-12 h-12 text-purple-400" strokeWidth={1.5} />
              <div className="absolute inset-0 blur-md bg-purple-500 opacity-40 rounded-full" />
            </div>
          </div>
          <h1
            className="text-3xl font-black gradient-text tracking-wide"
            style={{ fontFamily: "Orbitron, monospace" }}
          >
            GAMING<span style={{ color: "#06b6d4" }}>PRO</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">AI-Powered Game Discovery</p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-strong rounded-2xl p-8 shadow-2xl"
          style={{ boxShadow: "0 0 60px rgba(124, 58, 237, 0.1), 0 25px 50px rgba(0,0,0,0.5)" }}
        >
          {/* Mode Toggle */}
          <div className="flex rounded-xl p-1 mb-6" style={{ background: "rgba(0,0,0,0.3)" }}>
            {(["login", "signup"] as Mode[]).map((m) => (
              <button
                key={m}
                id={`tab-${m}`}
                onClick={() => {
                  setMode(m);
                  setErrors({});
                }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 capitalize ${
                  mode === m
                    ? "bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-lg"
                    : "text-slate-400 hover:text-white"
                }`}
                style={{ fontFamily: mode === m ? "Orbitron, monospace" : "Inter, sans-serif" }}
              >
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {/* Global Error */}
          <AnimatePresence>
            {errors.general && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {errors.general}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} noValidate>
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, x: mode === "signup" ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: mode === "signup" ? -20 : 20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="space-y-4">
                  {/* Username */}
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Username
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                      <input
                        id="username"
                        type="text"
                        autoComplete={mode === "login" ? "username" : "new-username"}
                        placeholder="YourGamerTag"
                        value={form.username}
                        onChange={(e) => setField("username", e.target.value)}
                        className={`input-field pl-10 ${errors.username ? "error" : ""}`}
                        aria-invalid={!!errors.username}
                        aria-describedby={errors.username ? "username-error" : undefined}
                      />
                    </div>
                    {errors.username && (
                      <p id="username-error" className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.username}
                      </p>
                    )}
                  </div>

                  {/* Email (signup only) */}
                  {mode === "signup" && (
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
                        Email{" "}
                        <span className="text-slate-500 font-normal">(optional — for password recovery)</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                        <input
                          id="email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => setField("email", e.target.value)}
                          className={`input-field pl-10 ${errors.email ? "error" : ""}`}
                          aria-invalid={!!errors.email}
                          aria-describedby={errors.email ? "email-error" : undefined}
                        />
                      </div>
                      {errors.email && (
                        <p id="email-error" className="text-red-400 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {errors.email}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Password */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        placeholder={mode === "login" ? "Your password" : "Min. 6 characters"}
                        value={form.password}
                        onChange={(e) => setField("password", e.target.value)}
                        className={`input-field pl-10 pr-10 ${errors.password ? "error" : ""}`}
                        aria-invalid={!!errors.password}
                        aria-describedby={errors.password ? "password-error" : undefined}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p id="password-error" className="text-red-400 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Age (signup only) */}
                  {mode === "signup" && (
                    <div>
                      <label htmlFor="age" className="block text-sm font-medium text-slate-300 mb-1.5">
                        Age
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                        <input
                          id="age"
                          type="number"
                          min={3}
                          max={120}
                          placeholder="Your age"
                          value={form.age}
                          onChange={(e) => setField("age", e.target.value)}
                          className={`input-field pl-10 ${errors.age ? "error" : ""}`}
                          aria-invalid={!!errors.age}
                          aria-describedby={errors.age ? "age-error" : "age-hint"}
                        />
                      </div>
                      {errors.age ? (
                        <p id="age-error" className="text-red-400 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {errors.age}
                        </p>
                      ) : (
                        <AnimatePresence>
                          {ageValid && (
                            <motion.p
                              id="age-hint"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className={`text-xs mt-1.5 flex items-center gap-1.5 px-2 py-1 rounded ${
                                isAdult
                                  ? "text-purple-400 bg-purple-500/10"
                                  : "text-yellow-400 bg-yellow-500/10"
                              }`}
                            >
                              {isAdult ? (
                                <>✓ Full catalog access — including M-rated titles</>
                              ) : (
                                <>⚠ Teen mode — catalog restricted to E, E10+, and T ratings</>
                              )}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Submit */}
            <motion.button
              type="submit"
              id={`btn-${mode}-submit`}
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary w-full mt-6 relative overflow-hidden"
              style={{ opacity: isLoading ? 0.7 : 1 }}
            >
              <span className="flex items-center justify-center gap-2">
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {mode === "login" ? "Signing in..." : "Creating account..."}
                  </>
                ) : (
                  <>
                    {mode === "login" ? "Enter the Arena" : "Begin Your Journey"}
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </span>
            </motion.button>
          </form>

          {/* Switch mode hint */}
          <p className="text-center text-slate-500 text-sm mt-4">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setErrors({});
              }}
              className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </motion.div>

        {/* Age disclaimer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center text-slate-600 text-xs mt-4 max-w-xs mx-auto"
        >
          Age is verified server-side for content gating. Users under 18 are restricted to age-appropriate titles only.
        </motion.p>
      </div>
    </div>
  );
}
