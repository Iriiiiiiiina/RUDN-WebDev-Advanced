import bcrypt from "bcryptjs";
import * as usersRepository from "../repositories/users.repository.ts";

export async function register(email: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  return usersRepository.create(email, passwordHash);
}
