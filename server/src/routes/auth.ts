import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { envVar } from "../constants/env-var.js";
import { response } from "../utils/json-response.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";

const router = Router();

router.post("/signup", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body as {
      username: string;
      password: string;
    };

    if (!username || !password) {
      return response.error(res, "Username and password are required");
    }

    if (password.length < 6) {
      return response.error(res, "Password must be at least 6 characters");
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

router.get("/me", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { userDetails: true },
    });

    if (!user) {
      return response.error(res, "User not found", 404);
    }

    return response.ok(res, {
      id: user.id,
      username: user.username,
      isOnBoarded: user.isOnBoarded,
      role: user.role,
      interests: user.userDetails?.interest ?? [],
      skills: user.userDetails?.skills ?? [],
      currentStreak: user.userDetails?.currentStreak ?? 0,
      longestStreak: user.userDetails?.longestStreak ?? 0,
      totalXp: user.userDetails?.totalXp ?? 0,
    });
  } catch (error) {
    console.error("Get me failed:", error);
    return response.error(res, "Internal server error", 500);
  }
});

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

export default router;
