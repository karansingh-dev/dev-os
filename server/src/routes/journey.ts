import { Router, type Request, type Response } from "express";
import { prisma } from "../lib/prisma.js";
import { response } from "../utils/json-response.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";
import { getGeneralGoal, generateSyllabus, type UserContext } from "../ai/index.js";
import { logActivity } from "../helpers/activity.js";

async function getUserContext(userId: string): Promise<UserContext | undefined> {
  const detail = await prisma.userDetail.findUnique({ where: { userId } });
  if (!detail) return undefined;
  return {
    interests: detail.interest,
    skills: detail.skills,
  };
}

const router = Router();

function getParamId(req: Request): string | null {
  const id = req.params["id"];
  if (typeof id === "string") return id;
  return null;
}

router.post(
  "/journey/generate-goal",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const { message } = req.body as { message: string };
      if (!message) {
        return response.error(res, "Message is required");
      }

      const userContext = await getUserContext(req.userId!);
      const goalData = await getGeneralGoal(message, userContext);
      return response.ok(res, goalData, "Goal generated");
    } catch (error) {
      console.error("Generate goal failed:", error);
      return response.error(res, "Failed to generate goal", 500);
    }
  },
);

router.post(
  "/journey/generate-syllabus",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const { goal, daysToComplete } = req.body as {
        goal: string;
        daysToComplete: number;
      };
      if (!goal || !daysToComplete) {
        return response.error(res, "Goal and daysToComplete are required");
      }

      const userContext = await getUserContext(req.userId!);
      const syllabus = await generateSyllabus({
        goal,
        daysToComplete,
        ...(userContext ? { userContext } : {}),
      });
      return response.ok(res, syllabus, "Syllabus generated");
    } catch (error) {
      console.error("Generate syllabus failed:", error);
      return response.error(res, "Failed to generate syllabus", 500);
    }
  },
);

router.post(
  "/journey",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const { goal, daysToComplete, syllabus } = req.body as {
        goal: string;
        daysToComplete: number;
        syllabus: Record<string, string[]>;
      };
      const userId = req.userId!;

      if (!goal || !daysToComplete || !syllabus) {
        return response.error(
          res,
          "Goal, daysToComplete, and syllabus are required",
        );
      }

      const journey = await prisma.journey.create({
        data: {
          userId,
          goal,
          daysToComplete,
          tasks: {
            create: Object.entries(syllabus).map(([day, topics]) => ({
              dayOnwhichItshouldBeCompleted: parseInt(day),
              topics,
              isDone: false,
            })),
          },
        },
        include: {
          tasks: { orderBy: { dayOnwhichItshouldBeCompleted: "asc" } },
        },
      });

      await logActivity(userId, "JOURNEY_CREATED", `Started journey: ${goal}`, {
        journeyId: journey.id,
        goal,
      });

      return response.ok(res, journey, "Journey created", 201);
    } catch (error) {
      console.error("Create journey failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.get(
  "/journeys",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const journeys = await prisma.journey.findMany({
        where: { userId },
        orderBy: { createdOn: "desc" },
        include: {
          tasks: { orderBy: { dayOnwhichItshouldBeCompleted: "asc" } },
        },
      });

      const result = journeys.map((j) => {
        const totalTasks = j.tasks.length;
        const completedTasks = j.tasks.filter((t) => t.isDone).length;
        const progress =
          totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return { ...j, totalTasks, completedTasks, progress };
      });

      return response.ok(res, result);
    } catch (error) {
      console.error("Get journeys failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.get(
  "/journey/:id",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const journeyId = getParamId(req);
      if (!journeyId)
        return response.error(res, "Journey ID is required");

      const journey = await prisma.journey.findUnique({
        where: { id: journeyId },
        include: {
          tasks: {
            orderBy: { dayOnwhichItshouldBeCompleted: "asc" },
            include: {
              taskResource: true,
              notes: { orderBy: { updatedOn: "desc" } },
            },
          },
        },
      });

      if (!journey || journey.userId !== req.userId) {
        return response.error(res, "Journey not found", 404);
      }

      const totalTasks = journey.tasks.length;
      const completedTasks = journey.tasks.filter((t) => t.isDone).length;
      const progress =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return response.ok(res, {
        ...journey,
        totalTasks,
        completedTasks,
        progress,
      });
    } catch (error) {
      console.error("Get journey failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.delete(
  "/journey/:id",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const journeyId = getParamId(req);
      if (!journeyId) return response.error(res, "Journey ID is required");

      const journey = await prisma.journey.findUnique({
        where: { id: journeyId },
      });

      if (!journey || journey.userId !== req.userId) {
        return response.error(res, "Journey not found", 404);
      }

      await prisma.journey.delete({ where: { id: journeyId } });
      return response.okMessage(res, "Journey deleted");
    } catch (error) {
      console.error("Delete journey failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

export default router;
