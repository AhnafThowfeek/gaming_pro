import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "GamingPro — AI-Powered Game Discovery",
  description:
    "Discover the perfect games for your age, hardware, and preferences. GamingPro uses AI to match you with games you'll love.",
  keywords: ["gaming", "game discovery", "AI games", "game recommendations"],
  openGraph: {
    title: "GamingPro — AI-Powered Game Discovery",
    description: "Find your perfect game. Powered by AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
