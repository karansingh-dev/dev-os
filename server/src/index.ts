import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { response } from "./utils/json-response.js";
import { envVar } from "./constants/env-var.js";
import { prisma } from "./lib/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  generateSyllabus,
  getGeneralGoal,
  getResourceForTopics,
  generateBuildInPublicContent,
} from "./ai/index.js";
import { authMiddleware, type AuthRequest } from "./middleware/auth.js";

const port = envVar.PORT || 3000;

const app: Application = express();

app.use(
  cors({
    origin: true,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(bodyParser.json());

const router = express.Router();

function getParamId(req: Request): string | null {
  const id = req.params["id"];
  if (typeof id === "string") return id;
  return null;
}

// ─── Health ─────────────────────────────────────────────────────────────────
router.get("/health", async (_req: Request, res: Response) => {
  return response.okMessage(res, "Healthy");
});

// ─── Auth ───────────────────────────────────────────────────────────────────
router.post("/signup", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body as {
      username: string;
      password: string;
    };

    if (!username || !password) {
      return response.error(res, "Username and password are required");
    }

    const userExists = await prisma.user.findFirst({ where: { username } });
    if (userExists) {
      return response.error(res, "User already exists", 409);
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    await prisma.user.create({
      data: { username, password: hashPassword },
    });

    return response.okMessage(res, "User created successfully", 201);
  } catch (error) {
    console.error("Signup failed:", error);
    return response.error(res, "Internal server error", 500);
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body as {
      username: string;
      password: string;
    };

    if (!username || !password) {
      return response.error(res, "Username and password are required");
    }

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      return response.error(res, "User does not exist", 404);
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return response.error(res, "Invalid password", 401);
    }

    const secret = envVar.JWT_SECRET;
    if (!secret) {
      return response.error(res, "Server configuration error", 500);
    }

    const token = jwt.sign({ userId: user.id }, secret);

    return response.ok(
      res,
      {
        token,
        user: {
          id: user.id,
          username: user.username,
          isOnBoarded: user.isOnBoarded,
        },
      },
      "Login successful",
    );
  } catch (error) {
    console.error("Login failed:", error);
    return response.error(res, "Internal server error", 500);
  }
});

// ─── Current User ───────────────────────────────────────────────────────────
router.get("/me", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return response.error(res, "User not found", 404);
    }

    const userDetail = await prisma.userDetail.findUnique({
      where: { userId },
    });

    return response.ok(res, {
      id: user.id,
      username: user.username,
      isOnBoarded: user.isOnBoarded,
      interests: userDetail?.interest ?? [],
      skills: userDetail?.skills ?? [],
    });
  } catch (error) {
    console.error("Get me failed:", error);
    return response.error(res, "Internal server error", 500);
  }
});

// ─── Onboarding ─────────────────────────────────────────────────────────────
router.post(
  "/onboarding",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const { interests, skills } = req.body as {
        interests: string[];
        skills: string[];
      };
      const userId = req.userId!;

      if (!interests?.length || !skills?.length) {
        return response.error(
          res,
          "Please provide at least one interest and skill",
        );
      }

      await prisma.userDetail.upsert({
        where: { userId },
        update: { interest: interests, skills },
        create: { userId, interest: interests, skills },
      });

      await prisma.user.update({
        where: { id: userId },
        data: { isOnBoarded: true },
      });

      return response.okMessage(res, "Onboarding completed");
    } catch (error) {
      console.error("Onboarding failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

// ─── Journey ────────────────────────────────────────────────────────────────

router.post(
  "/journey/generate-goal",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const { message } = req.body as { message: string };
      if (!message) {
        return response.error(res, "Message is required");
      }

      const goalData = await getGeneralGoal(message);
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

      const syllabus = await generateSyllabus({ goal, daysToComplete });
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
      });

      const tasks = await prisma.journeyTask.findMany({
        where: { journeyId: journey.id },
        orderBy: { dayOnwhichItshouldBeCompleted: "asc" },
      });

      return response.ok(res, { ...journey, tasks }, "Journey created", 201);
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
      });

      const result = [];
      for (const j of journeys) {
        const tasks = await prisma.journeyTask.findMany({
          where: { journeyId: j.id },
          orderBy: { dayOnwhichItshouldBeCompleted: "asc" },
        });

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter((t) => t.isDone).length;
        const progress =
          totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        result.push({ ...j, tasks, totalTasks, completedTasks, progress });
      }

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
      });

      if (!journey || journey.userId !== req.userId) {
        return response.error(res, "Journey not found", 404);
      }

      const tasks = await prisma.journeyTask.findMany({
        where: { journeyId: journey.id },
        orderBy: { dayOnwhichItshouldBeCompleted: "asc" },
      });

      const tasksWithDetails = [];
      for (const task of tasks) {
        const taskResource = await prisma.taskResource.findMany({
          where: { journeyTaskId: task.id },
        });
        const notes = await prisma.note.findMany({
          where: { journeyTaskId: task.id },
          orderBy: { updatedOn: "desc" },
        });
        tasksWithDetails.push({ ...task, taskResource, notes });
      }

      const totalTasks = tasks.length;
      const completedTasks = tasks.filter((t) => t.isDone).length;
      const progress =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return response.ok(res, {
        ...journey,
        tasks: tasksWithDetails,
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

// ─── Journey Tasks ──────────────────────────────────────────────────────────

router.put(
  "/task/:id/toggle",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const taskId = getParamId(req);
      if (!taskId) return response.error(res, "Task ID is required");

      const task = await prisma.journeyTask.findUnique({
        where: { id: taskId },
      });

      if (!task) {
        return response.error(res, "Task not found", 404);
      }

      const parentJourney = await prisma.journey.findUnique({
        where: { id: task.journeyId },
      });

      if (!parentJourney || parentJourney.userId !== req.userId) {
        return response.error(res, "Task not found", 404);
      }

      const updated = await prisma.journeyTask.update({
        where: { id: taskId },
        data: {
          isDone: !task.isDone,
          completedOn: !task.isDone ? new Date() : null,
        },
      });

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

      const task = await prisma.journeyTask.findUnique({
        where: { id: taskId },
      });

      if (!task) {
        return response.error(res, "Task not found", 404);
      }

      const parentJourney = await prisma.journey.findUnique({
        where: { id: task.journeyId },
      });

      if (!parentJourney || parentJourney.userId !== req.userId) {
        return response.error(res, "Task not found", 404);
      }

      const existingResources = await prisma.taskResource.findMany({
        where: { journeyTaskId: task.id },
      });

      if (existingResources.length > 0) {
        return response.ok(res, existingResources, "Resources already exist");
      }

      const resources = (await getResourceForTopics(task.topics)) as Record<
        string,
        { article: string; video: string; website: string }
      >;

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

      return response.ok(res, createdResources, "Resources generated");
    } catch (error) {
      console.error("Generate resources failed:", error);
      return response.error(res, "Failed to generate resources", 500);
    }
  },
);

// ─── Build In Public Content ────────────────────────────────────────────────

router.post(
  "/task/:id/generate-content",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const taskId = getParamId(req);
      if (!taskId) return response.error(res, "Task ID is required");

      const task = await prisma.journeyTask.findUnique({
        where: { id: taskId },
      });

      if (!task) {
        return response.error(res, "Task not found", 404);
      }

      const parentJourney = await prisma.journey.findUnique({
        where: { id: task.journeyId },
      });

      if (!parentJourney || parentJourney.userId !== req.userId) {
        return response.error(res, "Task not found", 404);
      }

      const notes = await prisma.note.findMany({
        where: { journeyTaskId: task.id },
        orderBy: { createdOn: "asc" },
      });

      const content = await generateBuildInPublicContent({
        goal: parentJourney.goal,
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

// ─── Notes ──────────────────────────────────────────────────────────────────

router.post(
  "/task/:id/notes",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const taskId = getParamId(req);
      if (!taskId) return response.error(res, "Task ID is required");

      const { content } = req.body as { content: string };
      if (!content) {
        return response.error(res, "Content is required");
      }

      const task = await prisma.journeyTask.findUnique({
        where: { id: taskId },
      });
      if (!task) return response.error(res, "Task not found", 404);

      const parentJourney = await prisma.journey.findUnique({
        where: { id: task.journeyId },
      });
      if (!parentJourney || parentJourney.userId !== req.userId) {
        return response.error(res, "Task not found", 404);
      }

      const note = await prisma.note.create({
        data: { journeyTaskId: task.id, content },
      });

      return response.ok(res, note, "Note saved", 201);
    } catch (error) {
      console.error("Save note failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.put(
  "/note/:id",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const noteId = getParamId(req);
      if (!noteId) return response.error(res, "Note ID is required");

      const { content } = req.body as { content: string };
      if (!content) {
        return response.error(res, "Content is required");
      }

      const note = await prisma.note.findUnique({ where: { id: noteId } });
      if (!note) return response.error(res, "Note not found", 404);

      const task = await prisma.journeyTask.findUnique({
        where: { id: note.journeyTaskId },
      });
      if (!task) return response.error(res, "Note not found", 404);

      const parentJourney = await prisma.journey.findUnique({
        where: { id: task.journeyId },
      });
      if (!parentJourney || parentJourney.userId !== req.userId) {
        return response.error(res, "Note not found", 404);
      }

      const updated = await prisma.note.update({
        where: { id: noteId },
        data: { content },
      });

      return response.ok(res, updated, "Note updated");
    } catch (error) {
      console.error("Update note failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.delete(
  "/note/:id",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const noteId = getParamId(req);
      if (!noteId) return response.error(res, "Note ID is required");

      const note = await prisma.note.findUnique({ where: { id: noteId } });
      if (!note) return response.error(res, "Note not found", 404);

      const task = await prisma.journeyTask.findUnique({
        where: { id: note.journeyTaskId },
      });
      if (!task) return response.error(res, "Note not found", 404);

      const parentJourney = await prisma.journey.findUnique({
        where: { id: task.journeyId },
      });
      if (!parentJourney || parentJourney.userId !== req.userId) {
        return response.error(res, "Note not found", 404);
      }

      await prisma.note.delete({ where: { id: noteId } });
      return response.okMessage(res, "Note deleted");
    } catch (error) {
      console.error("Delete note failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

// ─── Dashboard Stats ────────────────────────────────────────────────────────
router.get(
  "/dashboard/stats",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const journeys = await prisma.journey.findMany({
        where: { userId },
      });

      let totalTasks = 0;
      let completedTasks = 0;
      let activeJourneys = 0;
      let completedJourneys = 0;

      for (const j of journeys) {
        const tasks = await prisma.journeyTask.findMany({
          where: { journeyId: j.id },
        });
        const done = tasks.filter((t) => t.isDone).length;
        totalTasks += tasks.length;
        completedTasks += done;

        if (tasks.length > 0 && tasks.every((t) => t.isDone)) {
          completedJourneys++;
        } else if (tasks.some((t) => !t.isDone)) {
          activeJourneys++;
        }
      }

      const overallProgress =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return response.ok(res, {
        totalJourneys: journeys.length,
        activeJourneys,
        completedJourneys,
        totalTasks,
        completedTasks,
        overallProgress,
      });
    } catch (error) {
      console.error("Dashboard stats failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

app.use("/api", router);

app.listen(port, (error: Error | undefined) => {
  if (error) {
    console.error(`Error starting server: ${error}`);
    return;
  }
  console.log(`Server started on port: ${port}`);
});
