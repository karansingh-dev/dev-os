import { prisma } from "../lib/prisma.js";
import type { ActivityType, Prisma } from "../generated/prisma/client.js";

export async function logActivity(
  userId: string,
  type: ActivityType,
  description: string,
  metadata?: Prisma.InputJsonValue,
): Promise<void> {
  try {
    await prisma.activity.create({
      data: {
        userId,
        type,
        description,
        ...(metadata != null ? { metadata } : {}),
      },
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}

const XP_REWARDS: Partial<Record<ActivityType, number>> = {
  TASK_COMPLETED: 10,
  JOURNEY_COMPLETED: 50,
  NOTE_ADDED: 5,
  RESOURCE_GENERATED: 3,
  STREAK_MILESTONE: 25,
};

export async function updateStreak(userId: string): Promise<void> {
  try {
    const userDetail = await prisma.userDetail.findUnique({
      where: { userId },
    });
    if (!userDetail) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActive = userDetail.lastActiveDate
      ? new Date(userDetail.lastActiveDate)
      : null;

    if (lastActive) {
      lastActive.setHours(0, 0, 0, 0);
    }

    let newStreak = userDetail.currentStreak;

    if (!lastActive || today.getTime() - lastActive.getTime() > 2 * 86400000) {
      newStreak = 1;
    } else if (today.getTime() - lastActive.getTime() >= 86400000) {
      newStreak = userDetail.currentStreak + 1;
    }

    const xpGain = XP_REWARDS.TASK_COMPLETED ?? 10;

    await prisma.userDetail.update({
      where: { userId },
      data: {
        currentStreak: newStreak,
        longestStreak: Math.max(newStreak, userDetail.longestStreak),
        lastActiveDate: new Date(),
        totalXp: userDetail.totalXp + xpGain,
      },
    });

    if ([7, 14, 30, 60, 100].includes(newStreak)) {
      await logActivity(
        userId,
        "STREAK_MILESTONE",
        `Reached a ${newStreak}-day streak!`,
        { streak: newStreak },
      );
    }
  } catch (error) {
    console.error("Failed to update streak:", error);
  }
}
