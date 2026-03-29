-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('JOURNEY_CREATED', 'JOURNEY_COMPLETED', 'TASK_COMPLETED', 'NOTE_ADDED', 'RESOURCE_GENERATED', 'STREAK_MILESTONE', 'PORTFOLIO_UPDATED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'USER';

-- AlterTable
ALTER TABLE "user_detail" ADD COLUMN     "currentStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lastActiveDate" TIMESTAMP(3),
ADD COLUMN     "longestStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalXp" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "bookmark" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "resourceId" UUID,
    "title" TEXT,
    "url" TEXT,
    "note" TEXT,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "activity" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" "ActivityType" NOT NULL,
    "description" TEXT NOT NULL,
    "metadata" JSONB,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "portfolio" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "title" TEXT,
    "bio" TEXT,
    "avatarUrl" TEXT,
    "location" TEXT,
    "website" TEXT,
    "githubUrl" TEXT,
    "linkedinUrl" TEXT,
    "twitterUrl" TEXT,
    "skills" TEXT[],
    "experience" JSONB[],
    "projects" JSONB[],
    "education" JSONB[],
    "theme" TEXT NOT NULL DEFAULT 'dark',
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedOn" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "bookmark_id_key" ON "bookmark"("id");

-- CreateIndex
CREATE INDEX "bookmark_userId_idx" ON "bookmark"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "activity_id_key" ON "activity"("id");

-- CreateIndex
CREATE INDEX "activity_userId_createdOn_idx" ON "activity"("userId", "createdOn");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_id_key" ON "portfolio"("id");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_userId_key" ON "portfolio"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_slug_key" ON "portfolio"("slug");

-- CreateIndex
CREATE INDEX "portfolio_slug_idx" ON "portfolio"("slug");

-- CreateIndex
CREATE INDEX "journey_userId_idx" ON "journey"("userId");

-- CreateIndex
CREATE INDEX "journey_task_journeyId_idx" ON "journey_task"("journeyId");

-- CreateIndex
CREATE INDEX "note_journeyTaskId_idx" ON "note"("journeyTaskId");

-- CreateIndex
CREATE INDEX "task_resource_journeyTaskId_idx" ON "task_resource"("journeyTaskId");

-- AddForeignKey
ALTER TABLE "bookmark" ADD CONSTRAINT "bookmark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookmark" ADD CONSTRAINT "bookmark_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "task_resource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity" ADD CONSTRAINT "activity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio" ADD CONSTRAINT "portfolio_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
