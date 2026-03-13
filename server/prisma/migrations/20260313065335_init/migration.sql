-- CreateEnum
CREATE TYPE "TaskResourceType" AS ENUM ('ARTICLE', 'VIDEO', 'WEBSITE');

-- CreateTable
CREATE TABLE "user" (
    "id" UUID NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedOn" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "user_detail" (
    "userId" UUID NOT NULL,
    "interest" TEXT[],
    "skills" TEXT[]
);

-- CreateTable
CREATE TABLE "journey" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "goal" TEXT NOT NULL,
    "daysToComplete" INTEGER NOT NULL,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedOn" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "journey_task" (
    "id" UUID NOT NULL,
    "journeyId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "dayOnwhichItshouldBeCompleted" INTEGER NOT NULL,
    "isDone" BOOLEAN NOT NULL,
    "completedOn" BOOLEAN NOT NULL,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedOn" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "task_resource" (
    "id" UUID NOT NULL,
    "journeyTaskId" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "type" "TaskResourceType" NOT NULL,
    "createdOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedOn" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "user_id_key" ON "user"("id");

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "user_detail_userId_key" ON "user_detail"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "journey_id_key" ON "journey"("id");

-- CreateIndex
CREATE UNIQUE INDEX "journey_task_id_key" ON "journey_task"("id");

-- CreateIndex
CREATE UNIQUE INDEX "task_resource_id_key" ON "task_resource"("id");

-- AddForeignKey
ALTER TABLE "user_detail" ADD CONSTRAINT "user_detail_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey" ADD CONSTRAINT "journey_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_task" ADD CONSTRAINT "journey_task_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "journey"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "task_resource" ADD CONSTRAINT "task_resource_journeyTaskId_fkey" FOREIGN KEY ("journeyTaskId") REFERENCES "journey_task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
