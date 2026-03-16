/*
  Warnings:

  - The `completedOn` column on the `journey_task` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- DropForeignKey
ALTER TABLE "journey_task" DROP CONSTRAINT "journey_task_journeyId_fkey";

-- DropForeignKey
ALTER TABLE "task_resource" DROP CONSTRAINT "task_resource_journeyTaskId_fkey";

-- AlterTable
ALTER TABLE "journey_task" ALTER COLUMN "isDone" SET DEFAULT false,
DROP COLUMN "completedOn",
ADD COLUMN     "completedOn" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "note" (
    "id" UUID NOT NULL,
    "journeyTaskId" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedOn" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "note_id_key" ON "note"("id");

-- AddForeignKey
ALTER TABLE "journey_task" ADD CONSTRAINT "journey_task_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_resource" ADD CONSTRAINT "task_resource_journeyTaskId_fkey" FOREIGN KEY ("journeyTaskId") REFERENCES "journey_task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "note" ADD CONSTRAINT "note_journeyTaskId_fkey" FOREIGN KEY ("journeyTaskId") REFERENCES "journey_task"("id") ON DELETE CASCADE ON UPDATE CASCADE;
