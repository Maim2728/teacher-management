/*
  Warnings:

  - Added the required column `academicYear` to the `class_coefficient_rules` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_class_coefficient_rules" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "academicYear" TEXT NOT NULL,
    "minStudents" INTEGER NOT NULL,
    "maxStudents" INTEGER,
    "coefficient" REAL NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_class_coefficient_rules" ("academicYear", "coefficient", "createdAt", "description", "id", "isActive", "maxStudents", "minStudents", "updatedAt") SELECT "2024-2025", "coefficient", "createdAt", "description", "id", "isActive", "maxStudents", "minStudents", "updatedAt" FROM "class_coefficient_rules";
DROP TABLE "class_coefficient_rules";
ALTER TABLE "new_class_coefficient_rules" RENAME TO "class_coefficient_rules";
CREATE UNIQUE INDEX "class_coefficient_rules_academicYear_minStudents_maxStudents_key" ON "class_coefficient_rules"("academicYear", "minStudents", "maxStudents");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
