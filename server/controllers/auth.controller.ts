import type { Request, Response } from "express";
import * as authService from "../services/auth.service.ts";

export async function register(req: Request, res: Response) {
  const user = await authService.register(req.body.email, req.body.password);
  if (!user) {
    res.status(409).json({ error: "Пользователь с такой почтой уже существует" });
    return;
  }
  res.status(201).json(user);
}
