import type { Request, Response, NextFunction } from "express";

export function validateNewCard(req: Request, res: Response, next: NextFunction) {
  const title: unknown = req.body?.title;
  if (typeof title !== "string" || !title.trim()) {
    res.status(400).json({ error: "title обязателен и не может быть пустым" });
    return;
  }
  req.body.title = title.trim();
  next();
}
