"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Gamepad2, LogOut, User, Zap } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navLinks = [
    { href: "/games", label: "Discover" },
    { href: "/setup", label: "My Setup" },
  ];

  return (
    <nav className="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Gamepad2
                className="w-8 h-8 text-purple-400 group-hover:text-purple-300 transition-colors"
                strokeWidth={1.5}
              />
              <div className="absolute inset-0 blur-sm bg-purple-500 opacity-30 group-hover:opacity-50 transition-opacity rounded-full" />
            </div>
            <span
              className="font-gaming font-bold text-xl gradient-text-purple-cyan"
              style={{ fontFamily: "Orbitron, monospace" }}
            >
              GAMING<span className="text-cyan-400">PRO</span>
            </span>
          </Link>

          {/* Nav Links */}
          {session && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    pathname === link.href
                      ? "text-white bg-purple-500/20 border border-purple-500/30"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* User Area */}
          <div className="flex items-center gap-3">
            {session ? (
              <>
                {/* Content Rating Badge */}
                <div
                  className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                    (session.user as any)?.contentRating === "adult"
                      ? "bg-purple-500/20 border-purple-500/30 text-purple-300"
                      : "bg-yellow-500/20 border-yellow-500/30 text-yellow-300"
                  }`}
                >
                  <Zap className="w-3 h-3" />
                  {(session.user as any)?.contentRating === "adult"
                    ? "Full Access"
                    : "Teen Mode"}
                </div>

                {/* User */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass text-sm text-slate-300">
                  <User className="w-4 h-4 text-purple-400" />
                  <span className="hidden sm:inline max-w-24 truncate">
                    {session.user?.name}
                  </span>
                </div>

                {/* Logout */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm border border-transparent hover:border-red-500/20"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </motion.button>
              </>
            ) : (
              <Link
                href="/login"
                className="btn-primary text-sm py-2 px-4"
              >
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
