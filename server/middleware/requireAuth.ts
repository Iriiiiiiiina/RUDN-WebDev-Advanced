import type { Request, Response, NextFunction } from "express";
import { readToken } from "../token.ts";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token: unknown = req.cookies?.token;
  if (typeof token !== "string") {
    res.status(401).json({ error: "Требуется вход" });
    return;
  }
  try {
    const payload = readToken(token);
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch {
    res.status(401).json({ error: "Требуется вход" });
    return;
  }
  next();
}

export function currentUser(req: Request) {
  if (!req.user) throw new Error("На роуте не подключён requireAuth");
  return req.user;
}
