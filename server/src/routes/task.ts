import { Router, type Request, type Response } from "express";
import { prisma } from "../lib/prisma.js";
import { response } from "../utils/json-response.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";
import {
  getResourceForTopics,
  generateBuildInPublicContent,
} from "../ai/index.js";
import { logActivity, updateStreak } from "../helpers/activity.js";

const router = Router();

function getParamId(req: Request): string | null {
  const id = req.params["id"];
  if (typeof id === "string") return id;
  return null;
}

async function verifyTaskOwnership(taskId: string, userId: string) {
  const task = await prisma.journeyTask.findUnique({
    where: { id: taskId },
    include: { journey: true },
  });

  if (!task || task.journey.userId !== userId) {
    return null;
  }

  return task;
}

router.put(
  "/task/:id/toggle",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const taskId = getParamId(req);
      if (!taskId) return response.error(res, "Task ID is required");

      const task = await verifyTaskOwnership(taskId, req.userId!);
      if (!task) return response.error(res, "Task not found", 404);

      const newDone = !task.isDone;
      const updated = await prisma.journeyTask.update({
        where: { id: taskId },
        data: {
          isDone: newDone,
          completedOn: newDone ? new Date() : null,
        },
      });

      if (newDone) {
        await logActivity(
          req.userId!,
          "TASK_COMPLETED",
          `Completed Day ${task.dayOnwhichItshouldBeCompleted} tasks`,
          { taskId, topics: task.topics },
        );

        await updateStreak(req.userId!);

        const allTasks = await prisma.journeyTask.findMany({
          where: { journeyId: task.journeyId },
        });
        const allDone = allTasks.every((t) =>
          t.id === taskId ? newDone : t.isDone,
        );
        if (allDone) {
          const journey = await prisma.journey.findUnique({
            where: { id: task.journeyId },
          });
          if (journey) {
            await logActivity(
              req.userId!,
              "JOURNEY_COMPLETED",
              `Completed journey: ${journey.goal}`,
              { journeyId: journey.id },
            );
          }
        }
      }

      return response.ok(res, updated, "Task updated");
    } catch (error) {
      console.error("Toggle task failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.post(
  "/task/:id/resources",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const taskId = getParamId(req);
      if (!taskId) return response.error(res, "Task ID is required");

      const task = await verifyTaskOwnership(taskId, req.userId!);
      if (!task) return response.error(res, "Task not found", 404);

      const existingResources = await prisma.taskResource.findMany({
        where: { journeyTaskId: task.id },
      });

      if (existingResources.length > 0) {
        return response.ok(res, existingResources, "Resources already exist");
      }

      const resources = await getResourceForTopics(task.topics);

      const resourceRecords: {
        journeyTaskId: string;
        url: string;
        type: "ARTICLE" | "VIDEO" | "WEBSITE";
      }[] = [];

      for (const [, topicRes] of Object.entries(resources)) {
        if (topicRes.article)
          resourceRecords.push({
            journeyTaskId: task.id,
            url: topicRes.article,
            type: "ARTICLE",
          });
        if (topicRes.video)
          resourceRecords.push({
            journeyTaskId: task.id,
            url: topicRes.video,
            type: "VIDEO",
          });
        if (topicRes.website)
          resourceRecords.push({
            journeyTaskId: task.id,
            url: topicRes.website,
            type: "WEBSITE",
          });
      }

      if (resourceRecords.length > 0) {
        await prisma.taskResource.createMany({ data: resourceRecords });
      }

      const createdResources = await prisma.taskResource.findMany({
        where: { journeyTaskId: task.id },
      });

      await logActivity(
        req.userId!,
        "RESOURCE_GENERATED",
        `Generated resources for Day ${task.dayOnwhichItshouldBeCompleted}`,
        { taskId, resourceCount: createdResources.length },
      );

      return response.ok(res, createdResources, "Resources generated");
    } catch (error) {
      console.error("Generate resources failed:", error);
      return response.error(res, "Failed to generate resources", 500);
    }
  },
);

router.post(
  "/task/:id/generate-content",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const taskId = getParamId(req);
      if (!taskId) return response.error(res, "Task ID is required");

      const task = await verifyTaskOwnership(taskId, req.userId!);
      if (!task) return response.error(res, "Task not found", 404);

      const notes = await prisma.note.findMany({
        where: { journeyTaskId: task.id },
        orderBy: { createdOn: "asc" },
      });

      const content = await generateBuildInPublicContent({
        goal: task.journey.goal,
        day: task.dayOnwhichItshouldBeCompleted,
        topics: task.topics,
        notes: notes.map((n) => n.content),
      });

      return response.ok(res, content, "Content generated");
    } catch (error) {
      console.error("Generate content failed:", error);
      return response.error(res, "Failed to generate content", 500);
    }
  },
);

export default router;
