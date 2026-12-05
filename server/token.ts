import jwt from "jsonwebtoken";
import type { Role } from "./types/user.ts";

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) throw new Error("Укажите JWT_SECRET длиной не менее 32 символов");
const SECRET: string = secret;

export type TokenPayload = { sub: string; role: Role };

export function createToken(userId: number, role: Role): string {
  return jwt.sign({ sub: String(userId), role }, SECRET, { algorithm: "HS256", expiresIn: "2h" });
}

export function readToken(token: string): TokenPayload {
  const payload = jwt.verify(token, SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || typeof payload.sub !== "string" ||
      !/^\d+$/.test(payload.sub) || !Number.isSafeInteger(Number(payload.sub)) ||
      Number(payload.sub) < 1 || Number(payload.sub) > 2147483647 ||
      (payload.role !== "user" && payload.role !== "moderator")) {
    throw new Error("Некорректный токен");
  }
  return { sub: payload.sub, role: payload.role };
}
