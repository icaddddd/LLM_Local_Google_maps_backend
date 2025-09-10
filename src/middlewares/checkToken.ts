import { Request, Response, NextFunction } from "express";

export function checkToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: "Missing Authorization header" });
    return;
  }
  const token = authHeader.split(" ")[1];
  if (token !== process.env.DUMMY_JWT) {
    res.status(403).json({ error: "Invalid token", status: false });
    return;
  }
  next();
}
