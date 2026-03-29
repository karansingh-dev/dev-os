import { Router, type Request, type Response } from "express";
import { prisma } from "../lib/prisma.js";
import { response } from "../utils/json-response.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";
import type { Prisma } from "../generated/prisma/client.js";

const router = Router();

router.get(
  "/portfolio",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const portfolio = await prisma.portfolio.findUnique({
        where: { userId },
      });

      if (!portfolio) {
        return response.ok(res, null, "No portfolio found");
      }

      return response.ok(res, portfolio);
    } catch (error) {
      console.error("Get portfolio failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.put(
  "/portfolio",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const body = req.body as {
        displayName: string;
        slug: string;
        title?: string;
        bio?: string;
        avatarUrl?: string;
        location?: string;
        website?: string;
        githubUrl?: string;
        linkedinUrl?: string;
        twitterUrl?: string;
        skills?: string[];
        experience?: Record<string, unknown>[];
        projects?: Record<string, unknown>[];
        education?: Record<string, unknown>[];
        theme?: string;
        isPublic?: boolean;
      };

      if (!body.displayName || !body.slug) {
        return response.error(res, "Display name and slug are required");
      }

      const slugRegex = /^[a-z0-9-]+$/;
      if (!slugRegex.test(body.slug)) {
        return response.error(
          res,
          "Slug must contain only lowercase letters, numbers, and hyphens",
        );
      }

      const existingSlug = await prisma.portfolio.findUnique({
        where: { slug: body.slug },
      });
      if (existingSlug && existingSlug.userId !== userId) {
        return response.error(res, "This slug is already taken", 409);
      }

      const portfolio = await prisma.portfolio.upsert({
        where: { userId },
        update: {
          displayName: body.displayName,
          slug: body.slug,
          title: body.title ?? null,
          bio: body.bio ?? null,
          avatarUrl: body.avatarUrl ?? null,
          location: body.location ?? null,
          website: body.website ?? null,
          githubUrl: body.githubUrl ?? null,
          linkedinUrl: body.linkedinUrl ?? null,
          twitterUrl: body.twitterUrl ?? null,
          skills: body.skills ?? [],
          experience: (body.experience ?? []) as Prisma.InputJsonValue[],
          projects: (body.projects ?? []) as Prisma.InputJsonValue[],
          education: (body.education ?? []) as Prisma.InputJsonValue[],
          theme: body.theme ?? "dark",
          isPublic: body.isPublic ?? true,
        },
        create: {
          userId,
          displayName: body.displayName,
          slug: body.slug,
          title: body.title ?? null,
          bio: body.bio ?? null,
          avatarUrl: body.avatarUrl ?? null,
          location: body.location ?? null,
          website: body.website ?? null,
          githubUrl: body.githubUrl ?? null,
          linkedinUrl: body.linkedinUrl ?? null,
          twitterUrl: body.twitterUrl ?? null,
          skills: body.skills ?? [],
          experience: (body.experience ?? []) as Prisma.InputJsonValue[],
          projects: (body.projects ?? []) as Prisma.InputJsonValue[],
          education: (body.education ?? []) as Prisma.InputJsonValue[],
          theme: body.theme ?? "dark",
          isPublic: body.isPublic ?? true,
        },
      });

      return response.ok(res, portfolio, "Portfolio saved");
    } catch (error) {
      console.error("Save portfolio failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

// Public endpoint — no auth required
router.get("/p/:slug", async (req: Request, res: Response) => {
  try {
    const slug = req.params["slug"] as string;
    if (!slug) return response.error(res, "Slug is required");

    const portfolio = await prisma.portfolio.findUnique({
      where: { slug },
    });

    if (!portfolio || !portfolio.isPublic) {
      return response.error(res, "Portfolio not found", 404);
    }

    const user = await prisma.user.findUnique({
      where: { id: portfolio.userId },
      include: {
        userDetails: true,
        journey: {
          include: { tasks: true },
          orderBy: { createdOn: "desc" },
          take: 5,
        },
      },
    });

    const journeyStats = (user?.journey ?? []).map((j) => ({
      goal: j.goal,
      daysToComplete: j.daysToComplete,
      totalTasks: j.tasks.length,
      completedTasks: j.tasks.filter((t) => t.isDone).length,
      progress: j.tasks.length > 0
        ? Math.round(
            (j.tasks.filter((t) => t.isDone).length / j.tasks.length) * 100,
          )
        : 0,
    }));

    return response.ok(res, {
      displayName: portfolio.displayName,
      slug: portfolio.slug,
      title: portfolio.title,
      bio: portfolio.bio,
      avatarUrl: portfolio.avatarUrl,
      location: portfolio.location,
      website: portfolio.website,
      githubUrl: portfolio.githubUrl,
      linkedinUrl: portfolio.linkedinUrl,
      twitterUrl: portfolio.twitterUrl,
      skills: portfolio.skills,
      experience: portfolio.experience,
      projects: portfolio.projects,
      education: portfolio.education,
      theme: portfolio.theme,
      learningJourneys: journeyStats,
      totalXp: user?.userDetails?.totalXp ?? 0,
      currentStreak: user?.userDetails?.currentStreak ?? 0,
    });
  } catch (error) {
    console.error("Get public portfolio failed:", error);
    return response.error(res, "Internal server error", 500);
  }
});

export default router;
