import { Request, Response, NextFunction } from "express";
import NodeCache from "node-cache";

const userRequests = new NodeCache({ stdTTL: 60 });

export function quotaMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const userId = (req as any).userId || req.ip;
  const key = `quota:${userId}`;
  const current = (userRequests.get<number>(key) || 0) + 1;
  userRequests.set(key, current);
  if (current > 30) {
    res.status(429).json({ error: "Quota exceeded (30 req/min)" });
    return;
  }
  next();
}
