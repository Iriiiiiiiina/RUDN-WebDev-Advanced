import type { Request, Response, NextFunction } from "express";

export function validateCardFilter(req: Request, res: Response, next: NextFunction) {
  const value = req.query.hideDone;
  if (Object.keys(req.query).some((key) => key.startsWith("hideDone[")) ||
      (value !== undefined && value !== "true" && value !== "false")) {
    res.status(400).json({ error: "hideDone принимает true или false" });
    return;
  }
  res.locals.hideDone = value === "true";
  next();
}
