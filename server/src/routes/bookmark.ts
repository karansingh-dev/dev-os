import { Router, type Request, type Response } from "express";
import { prisma } from "../lib/prisma.js";
import { response } from "../utils/json-response.js";
import { authMiddleware, type AuthRequest } from "../middleware/auth.js";

const router = Router();

function getParamId(req: Request): string | null {
  const id = req.params["id"];
  if (typeof id === "string") return id;
  return null;
}

router.get(
  "/bookmarks",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const bookmarks = await prisma.bookmark.findMany({
        where: { userId },
        orderBy: { createdOn: "desc" },
        include: { resource: true },
      });

      return response.ok(res, bookmarks);
    } catch (error) {
      console.error("Get bookmarks failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.post(
  "/bookmarks",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.userId!;
      const { resourceId, title, url, note } = req.body as {
        resourceId?: string;
        title?: string;
        url?: string;
        note?: string;
      };

      if (!resourceId && !url) {
        return response.error(res, "Either resourceId or url is required");
      }

      if (resourceId) {
        const existing = await prisma.bookmark.findFirst({
          where: { userId, resourceId },
        });
        if (existing) {
          return response.ok(res, existing, "Already bookmarked");
        }
      }

      const bookmark = await prisma.bookmark.create({
        data: {
          userId,
          resourceId: resourceId ?? null,
          title: title ?? null,
          url: url ?? null,
          note: note ?? null,
        },
        include: { resource: true },
      });

      return response.ok(res, bookmark, "Bookmark created", 201);
    } catch (error) {
      console.error("Create bookmark failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

router.delete(
  "/bookmarks/:id",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const bookmarkId = getParamId(req);
      if (!bookmarkId) return response.error(res, "Bookmark ID is required");

      const bookmark = await prisma.bookmark.findUnique({
        where: { id: bookmarkId },
      });

      if (!bookmark || bookmark.userId !== req.userId) {
        return response.error(res, "Bookmark not found", 404);
      }

      await prisma.bookmark.delete({ where: { id: bookmarkId } });
      return response.okMessage(res, "Bookmark removed");
    } catch (error) {
      console.error("Delete bookmark failed:", error);
      return response.error(res, "Internal server error", 500);
    }
  },
);

export default router;
