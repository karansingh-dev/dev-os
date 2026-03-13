/*
  Warnings:

  - You are about to drop the column `title` on the `journey_task` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "journey_task" DROP COLUMN "title",
ADD COLUMN     "topics" TEXT[];
