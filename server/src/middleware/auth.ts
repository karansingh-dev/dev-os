import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { envVar } from "../constants/env-var.js";
import { response } from "../utils/json-response.js";

export interface AuthRequest extends Request {
  userId?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    response.error(res, "Unauthorized: No token provided", 401);
    return;
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    response.error(res, "Unauthorized: No token provided", 401);
    return;
  }

  const secret = envVar.JWT_SECRET;
  if (!secret) {
    response.error(res, "Server configuration error", 500);
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as unknown as {
      userId: string;
    };
    req.userId = decoded.userId;
    next();
  } catch {
    response.error(res, "Unauthorized: Invalid token", 401);
    return;
  }
};
