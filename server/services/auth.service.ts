import { createToken } from "../token.ts";
import bcrypt from "bcryptjs";
import * as usersRepository from "../repositories/users.repository.ts";

export async function register(email: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  return usersRepository.create(email, passwordHash);
}

export async function login(email: string, password: string) {
  const found = await usersRepository.findByEmailWithHash(email);
  if (!found || Buffer.byteLength(password, "utf8") > 72 || !(await bcrypt.compare(password, found.passwordHash))) return null;
  const { passwordHash: _passwordHash, ...user } = found;
  return { user, token: createToken(user.id, user.role) };
}
