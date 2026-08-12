# 🎮 GamingPro — AI-Powered Game Discovery Platform

A full-stack Next.js 15 application that helps users find games perfectly matched to their age, hardware, and preferences. Features age-gated content (ESRB-style), device-based filtering, and a premium dark neon gaming aesthetic.

---

## ✨ Features

- **Age-Gated Content** — Server-side ESRB content gating (E/E10+/T/M). Users under 18 are restricted to age-appropriate titles at the API level — not just hidden on the frontend.
- **Device Profiling** — Detects your GPU, RAM, and CPU to show spec compatibility for every game.
- **Smart Discovery** — Filter by genre, play mode, and platform. Game cards show "Perfect Match", "Compatible", or "Low Specs" badges.
- **Premium Gaming UI** — Dark neon aesthetic with Orbitron font, glassmorphism cards, particle backgrounds, and Framer Motion page transitions.
- **Video Previews** — Auto-playing muted video on card hover, with image fallback.
- **Screenshot Gallery** — In-game screenshots with lightbox and keyboard navigation.
- **35 Seed Games** — Complete demoable dataset with E, T, and M ratings across PC, Mobile, and Console platforms.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
# Copy the example file
copy .env.example .env.local
```

Edit `.env.local`:
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="change-this-to-a-random-32-char-string"
NEXTAUTH_URL="http://localhost:3000"
```

> **Tip:** Generate a secure secret with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

### 3. Set up the database
```bash
# Push schema to SQLite
npx prisma db push

# Seed with 35 sample games
npx ts-node prisma/seed.ts
```

### 4. Run the dev server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📖 How to Use

1. **Sign Up** at `/login` — Enter your username, password, and age. Users under 18 are automatically tagged as "teen" and restricted to E/E10+/T-rated games.

2. **Set Up Device** at `/setup` — Select your device type (PC, Laptop, Mobile, Console) and enter hardware specs. Choose your favorite genres, play mode, and session preference.

3. **Discover Games** at `/games` — Browse a personalized, filtered game catalog. Search, filter by genre/mode, and click "Show More" to paginate.

4. **Game Details** at `/games/[id]` — See the full game page: hero video/banner, screenshot gallery with lightbox, spec comparison table (your specs vs. game requirements), and Download/Buy Now buttons.

---

## 🗂 Project Structure

```
GAMIN PRO/
├── app/
│   ├── (root page → redirects)
│   ├── login/page.tsx          # Page 1: Login/Signup
│   ├── setup/page.tsx          # Page 2: Device & Preferences
│   ├── games/
│   │   ├── page.tsx            # Page 3: Game Grid
│   │   └── [id]/page.tsx       # Page 4: Game Detail
│   ├── api/
│   │   ├── auth/[...nextauth]/ # NextAuth handler
│   │   ├── auth/register/      # User registration
│   │   ├── user/setup/         # Save device profile
│   │   └── games/[id]/         # Game detail API
│   ├── layout.tsx
│   ├── providers.tsx
│   └── globals.css
├── components/
│   ├── GameCard.tsx            # Card with video hover
│   ├── SkeletonCard.tsx        # Loading placeholder
│   ├── RatingBadge.tsx         # ESRB badge
│   ├── SpecCompare.tsx         # Specs comparison table
│   ├── Carousel.tsx            # Screenshot gallery + lightbox
│   ├── VideoPlayer.tsx         # HTML5 video player
│   ├── Navbar.tsx              # Top navigation
│   ├── ParticleBackground.tsx  # Canvas particle effect
│   └── PageTransition.tsx      # Framer Motion wrapper
├── lib/
│   ├── auth.ts                 # NextAuth config
│   ├── prisma.ts               # DB client singleton
│   ├── filtering.ts            # Spec matching + rating logic
│   └── validations.ts          # Zod schemas
├── store/
│   └── useGameStore.ts         # Zustand state
├── prisma/
│   ├── schema.prisma           # DB schema
│   └── seed.ts                 # 35 sample games
├── prisma.config.ts            # Prisma 7 config
├── .env.local                  # Local environment vars
└── .env.example                # Template
```

---

## 🗄 Database

The app uses **SQLite** (via Prisma + better-sqlite3) for zero-config local development.

### Migrate to PostgreSQL / Supabase

1. Change `provider = "sqlite"` → `provider = "postgresql"` in `prisma/schema.prisma`
2. Update `DATABASE_URL` in `.env.local` to your Postgres connection string
3. Update `prisma.config.ts` datasource URL
4. Run `npx prisma db push` to migrate
5. Run `npx ts-node prisma/seed.ts` to re-seed

---

## 🔐 Security Model

| Feature | Implementation |
|---|---|
| Password hashing | bcrypt with 12 salt rounds |
| Session | JWT via NextAuth.js |
| Content gating | **Server-side only** — contentRating from JWT, never trusts client |
| Age validation | Validated with Zod on registration |
| Direct API bypass | Blocked — `/api/games` always reads session contentRating |

---

## 🎨 Design System

- **Background**: `#06060f` (void black)
- **Primary gradient**: Purple `#7c3aed` → Cyan `#06b6d4` → Magenta `#ec4899`
- **Fonts**: Orbitron (headings) + Inter (body)
- **Effects**: Glassmorphism, neon glows, particle canvas, Framer Motion transitions

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + custom CSS |
| Animations | Framer Motion |
| Auth | NextAuth.js v5 (beta) |
| ORM | Prisma 7 |
| Database | SQLite (better-sqlite3) |
| State | Zustand |
| Validation | Zod v4 |
| Icons | Lucide React |

---

## 🛠 Scripts

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run lint         # Lint with ESLint
npx prisma db push   # Push schema changes
npx ts-node prisma/seed.ts  # Re-seed games
```
