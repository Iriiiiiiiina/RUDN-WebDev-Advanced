import type { Request, Response, NextFunction } from "express";

export function validateCardFilter(req: Request, res: Response, next: NextFunction) {
  const value = req.query.hideDone;
  if (value !== undefined && value !== "true" && value !== "false") {
    res.status(400).json({ error: "hideDone принимает true или false" });
    return;
  }
  res.locals.hideDone = value === "true";
  next();
}
