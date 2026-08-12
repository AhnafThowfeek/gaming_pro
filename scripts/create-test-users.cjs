const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

async function main() {
  const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
  const prisma = new PrismaClient({ adapter });

  const users = await prisma.user.findMany({ select: { username: true, contentRating: true, age: true } });
  console.log("Existing users:", JSON.stringify(users));

  const gameCount = await prisma.game.count();
  console.log("Games in DB:", gameCount);

  const existing = await prisma.user.findUnique({ where: { username: "testuser" } });
  if (!existing) {
    const hash = await bcrypt.hash("test123", 12);
    await prisma.user.create({
      data: { username: "testuser", passwordHash: hash, age: 25, contentRating: "adult" }
    });
    console.log("✅ Created: testuser / test123 (adult)");
  } else {
    console.log("testuser already exists, contentRating:", existing.contentRating);
  }

  const existing2 = await prisma.user.findUnique({ where: { username: "teenkid" } });
  if (!existing2) {
    const hash = await bcrypt.hash("test123", 12);
    await prisma.user.create({
      data: { username: "teenkid", passwordHash: hash, age: 15, contentRating: "teen" }
    });
    console.log("✅ Created: teenkid / test123 (teen)");
  }

  await prisma.$disconnect();
}

main().catch(console.error);
