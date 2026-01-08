/*
  Warnings:

  - You are about to drop the column `effectiveDate` on the `payment_rates` table. All the data in the column will be lost.
  - Added the required column `academicYear` to the `payment_rates` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fromDate` to the `payment_rates` table without a default value. This is not possible if the table is not empty.
  - Added the required column `toDate` to the `payment_rates` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_payment_rates" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "baseRate" REAL NOT NULL,
    "academicYear" TEXT NOT NULL,
    "fromDate" DATETIME NOT NULL,
    "toDate" DATETIME NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_payment_rates" ("baseRate", "createdAt", "description", "id", "isActive", "updatedAt") SELECT "baseRate", "createdAt", "description", "id", "isActive", "updatedAt" FROM "payment_rates";
DROP TABLE "payment_rates";
ALTER TABLE "new_payment_rates" RENAME TO "payment_rates";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
