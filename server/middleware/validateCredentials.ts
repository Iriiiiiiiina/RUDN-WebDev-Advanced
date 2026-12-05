import type { Request, Response, NextFunction } from "express";

export function validateCredentials(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    res.status(400).json({ error: "Укажите почту и пароль от 8 символов (не более 72 байт)" });
    return;
  }
  req.body.email = email.trim().toLowerCase();
  next();
}

export function validateLoginCredentials(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || !email.trim() || typeof password !== "string") {
    res.status(400).json({ error: "Укажите почту и пароль" });
    return;
  }
  req.body.email = email.trim().toLowerCase();
  next();
}
