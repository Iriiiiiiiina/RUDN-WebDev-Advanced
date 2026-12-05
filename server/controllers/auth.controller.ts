import type { Request, Response, CookieOptions } from "express";
import * as authService from "../services/auth.service.ts";

export async function register(req: Request, res: Response) {
  const user = await authService.register(req.body.email, req.body.password);
  if (!user) {
    res.status(409).json({ error: "Пользователь с такой почтой уже существует" });
    return;
  }
  res.status(201).json(user);
}

export const AUTH_COOKIE: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: 2 * 60 * 60 * 1000,
};

export async function login(req: Request, res: Response) {
  const result = await authService.login(req.body.email, req.body.password);
  if (!result) {
    res.status(401).json({ error: "Неверная почта или пароль" });
    return;
  }
  res.cookie("token", result.token, AUTH_COOKIE);
  res.json(result.user);
}

export function logout(_req: Request, res: Response) {
  res.clearCookie("token", { httpOnly: true, sameSite: "lax", path: "/" });
  res.status(204).end();
}
