import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Get random element from array
 */
function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Get random integer between min and max (inclusive)
 */
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate random Vietnamese tax code (10 or 13 digits)
 */
function generateTaxCode(index: number): string {
  const prefix = String(index).padStart(4, "0");
  return `${prefix}${getRandomInt(100000, 999999)}`;
}

/**
 * Generate random bank account number
 */
function generateAccountNumber(): string {
  return String(getRandomInt(1000000000000, 9999999999999));
}

/**
 * Generate random date within range
 */
function getRandomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// ============================================================================
// MAIN FUNCTION
// ============================================================================

async function main() {}

main()
  .catch(e => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
