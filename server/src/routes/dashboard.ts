import { Router, type Response } from "express";
import { prisma } from "../lib/prisma.js";
import { response } from "../utils/json-response.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";

const router = Router();

router.get(
  "/dashboard/stats",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;

      const journeys = await prisma.journey.findMany({
        where: { userId },
        include: { tasks: true },
      });

      let totalTasks = 0;
      let completedTasks = 0;
      let activeJourneys = 0;
      let completedJourneys = 0;

      for (const j of journeys) {
        const done = j.tasks.filter((t) => t.isDone).length;
        totalTasks += j.tasks.length;
        completedTasks += done;

        if (j.tasks.length > 0 && j.tasks.every((t) => t.isDone)) {
          completedJourneys++;
        } else if (j.tasks.some((t) => !t.isDone)) {
          activeJourneys++;
        }
      }

      const overallProgress =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      const userDetail = await prisma.userDetail.findUnique({
        where: { userId },
      });

      return response.ok(res, {
        totalJourneys: journeys.length,
        activeJourneys,
        completedJourneys,
        totalTasks,
        completedTasks,
        overallProgress,
        currentStreak: userDetail?.currentStreak ?? 0,
        longestStreak: userDetail?.longestStreak ?? 0,
        totalXp: userDetail?.totalXp ?? 0,
      });
    } catch (error) {
      console.error("Dashboard stats failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.get(
  "/dashboard/activity",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);

      const activities = await prisma.activity.findMany({
        where: { userId },
        orderBy: { createdOn: "desc" },
        take: limit,
      });

      return response.ok(res, activities);
    } catch (error) {
      console.error("Dashboard activity failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.get(
  "/dashboard/weekly-activity",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const journeys = await prisma.journey.findMany({
        where: { userId },
        include: {
          tasks: {
            where: {
              isDone: true,
              completedOn: { gte: sevenDaysAgo },
            },
          },
        },
      });

      const dailyCounts: Record<string, number> = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const dateStr = d.toISOString().split("T")[0]!;
        dailyCounts[dateStr] = 0;
      }

      for (const j of journeys) {
        for (const task of j.tasks) {
          if (task.completedOn) {
            const dateStr = task.completedOn.toISOString().split("T")[0]!;
            if (dateStr in dailyCounts && dailyCounts[dateStr] !== undefined) {
              dailyCounts[dateStr] = dailyCounts[dateStr] + 1;
            }
          }
        }
      }

      const weeklyData = Object.entries(dailyCounts).map(([date, count]) => {
        const d = new Date(date + "T00:00:00");
        return {
          date,
          day: d.toLocaleDateString("en-US", { weekday: "short" }),
          tasksCompleted: count,
        };
      });

      return response.ok(res, weeklyData);
    } catch (error) {
      console.error("Weekly activity failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

export default router;
