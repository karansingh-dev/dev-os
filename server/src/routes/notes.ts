import { Router, type Request, type Response } from "express";
import { prisma } from "../lib/prisma.js";
import { response } from "../utils/json-response.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";
import { logActivity } from "../helpers/activity.js";

const router = Router();

function getParamId(req: Request): string | null {
  const id = req.params["id"];
  if (typeof id === "string") return id;
  return null;
}

async function verifyNoteOwnership(noteId: string, userId: string) {
  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: { journeyTask: { include: { journey: true } } },
  });

  if (!note || note.journeyTask.journey.userId !== userId) {
    return null;
  }

  return note;
}

router.post(
  "/task/:id/notes",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const taskId = getParamId(req);
      if (!taskId) return response.error(res, "Task ID is required");

      const { content } = req.body as { content: string };
      if (!content?.trim()) {
        return response.error(res, "Content is required");
      }

      const task = await prisma.journeyTask.findUnique({
        where: { id: taskId },
        include: { journey: true },
      });
      if (!task || task.journey.userId !== req.userId) {
        return response.error(res, "Task not found", 404);
      }

      const note = await prisma.note.create({
        data: { journeyTaskId: task.id, content: content.trim() },
      });

      await logActivity(
        req.userId!,
        "NOTE_ADDED",
        `Added note for Day ${task.dayOnwhichItshouldBeCompleted}`,
        { taskId, noteId: note.id },
      );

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
      if (!content?.trim()) {
        return response.error(res, "Content is required");
      }

      const note = await verifyNoteOwnership(noteId, req.userId!);
      if (!note) return response.error(res, "Note not found", 404);

      const updated = await prisma.note.update({
        where: { id: noteId },
        data: { content: content.trim() },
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

      const note = await verifyNoteOwnership(noteId, req.userId!);
      if (!note) return response.error(res, "Note not found", 404);

      await prisma.note.delete({ where: { id: noteId } });
      return response.okMessage(res, "Note deleted");
    } catch (error) {
      console.error("Delete note failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

export default router;
