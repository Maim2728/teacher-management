/*
  Warnings:

  - You are about to drop the `class_coefficients` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropIndex
DROP INDEX "class_coefficients_classId_key";

-- AlterTable
ALTER TABLE "payment_rates" ADD COLUMN "description" TEXT;

-- AlterTable
ALTER TABLE "teacher_coefficients" ADD COLUMN "description" TEXT;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "class_coefficients";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "class_coefficient_rules" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "minStudents" INTEGER NOT NULL,
    "maxStudents" INTEGER,
    "coefficient" REAL NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_assignments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "classId" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'Giảng viên chính',
    "assignedDate" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "assignments_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "assignments_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "teachers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_assignments" ("assignedDate", "classId", "createdAt", "id", "role", "teacherId", "updatedAt") SELECT "assignedDate", "classId", "createdAt", "id", "role", "teacherId", "updatedAt" FROM "assignments";
DROP TABLE "assignments";
ALTER TABLE "new_assignments" RENAME TO "assignments";
CREATE UNIQUE INDEX "assignments_classId_key" ON "assignments"("classId");
CREATE TABLE "new_classes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "semesterId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "classCode" TEXT NOT NULL,
    "className" TEXT NOT NULL,
    "studentCount" INTEGER NOT NULL,
    "finalStudentCount" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "classes_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "semesters" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "classes_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_classes" ("classCode", "className", "createdAt", "id", "semesterId", "studentCount", "subjectId", "updatedAt") SELECT "classCode", "className", "createdAt", "id", "semesterId", "studentCount", "subjectId", "updatedAt" FROM "classes";
DROP TABLE "classes";
ALTER TABLE "new_classes" RENAME TO "classes";
CREATE UNIQUE INDEX "classes_classCode_key" ON "classes"("classCode");
CREATE TABLE "new_semesters" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "academicYear" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_semesters" ("academicYear", "createdAt", "endDate", "id", "name", "startDate", "updatedAt") SELECT "academicYear", "createdAt", "endDate", "id", "name", "startDate", "updatedAt" FROM "semesters";
DROP TABLE "semesters";
ALTER TABLE "new_semesters" RENAME TO "semesters";
CREATE TABLE "new_subjects" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "credits" INTEGER NOT NULL,
    "coefficient" REAL NOT NULL,
    "periods" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_subjects" ("code", "coefficient", "createdAt", "credits", "id", "name", "periods", "updatedAt") SELECT "code", "coefficient", "createdAt", "credits", "id", "name", "periods", "updatedAt" FROM "subjects";
DROP TABLE "subjects";
ALTER TABLE "new_subjects" RENAME TO "subjects";
CREATE UNIQUE INDEX "subjects_code_key" ON "subjects"("code");
CREATE TABLE "new_teacher_payments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "teacherId" TEXT NOT NULL,
    "semesterId" TEXT NOT NULL,
    "totalAmount" REAL NOT NULL,
    "calculation" JSONB NOT NULL,
    "calculatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "teacher_payments_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "teachers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "teacher_payments_semesterId_fkey" FOREIGN KEY ("semesterId") REFERENCES "semesters" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_teacher_payments" ("calculation", "createdAt", "id", "semesterId", "teacherId", "totalAmount", "updatedAt") SELECT "calculation", "createdAt", "id", "semesterId", "teacherId", "totalAmount", "updatedAt" FROM "teacher_payments";
DROP TABLE "teacher_payments";
ALTER TABLE "new_teacher_payments" RENAME TO "teacher_payments";
CREATE UNIQUE INDEX "teacher_payments_teacherId_semesterId_key" ON "teacher_payments"("teacherId", "semesterId");
CREATE TABLE "new_teachers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "employeeCode" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "dateOfBirth" DATETIME NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "degreeId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "teachers_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "teachers_degreeId_fkey" FOREIGN KEY ("degreeId") REFERENCES "degrees" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_teachers" ("createdAt", "dateOfBirth", "degreeId", "departmentId", "email", "employeeCode", "fullName", "id", "phone", "updatedAt") SELECT "createdAt", "dateOfBirth", "degreeId", "departmentId", "email", "employeeCode", "fullName", "id", "phone", "updatedAt" FROM "teachers";
DROP TABLE "teachers";
ALTER TABLE "new_teachers" RENAME TO "teachers";
CREATE UNIQUE INDEX "teachers_employeeCode_key" ON "teachers"("employeeCode");
CREATE UNIQUE INDEX "teachers_email_key" ON "teachers"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
