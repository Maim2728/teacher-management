/*
  Warnings:

  - Added the required column `academicYear` to the `teacher_coefficients` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "coefficient_histories" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceYear" TEXT NOT NULL,
    "targetYear" TEXT NOT NULL,
    "copiedCount" INTEGER NOT NULL,
    "copiedData" JSONB NOT NULL,
    "performedBy" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_teacher_coefficients" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "degreeId" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "coefficient" REAL NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "teacher_coefficients_degreeId_fkey" FOREIGN KEY ("degreeId") REFERENCES "degrees" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_teacher_coefficients" ("coefficient", "createdAt", "degreeId", "description", "id", "updatedAt") SELECT "coefficient", "createdAt", "degreeId", "description", "id", "updatedAt" FROM "teacher_coefficients";
DROP TABLE "teacher_coefficients";
ALTER TABLE "new_teacher_coefficients" RENAME TO "teacher_coefficients";
CREATE UNIQUE INDEX "teacher_coefficients_degreeId_academicYear_key" ON "teacher_coefficients"("degreeId", "academicYear");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
