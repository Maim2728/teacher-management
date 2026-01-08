/*
  Warnings:

  - A unique constraint covering the columns `[academicYear]` on the table `payment_rates` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "payment_rates_academicYear_key" ON "payment_rates"("academicYear");
