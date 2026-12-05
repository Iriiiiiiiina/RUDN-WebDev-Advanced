import * as cardsRepository from "../repositories/cards.repository.ts";

import type { Role } from "../types/user.ts";

export async function getAll(hideDone = false) {
  return cardsRepository.getAll(hideDone);
}

export async function create(title: string, ownerId: number) {
  return cardsRepository.create(title, ownerId);
}

export async function remove(id: number, user: { id: number; role: Role }): Promise<"deleted" | "not-found" | "forbidden"> {
  const card = await cardsRepository.findById(id);
  if (!card) return "not-found";
  if (card.ownerId !== user.id && user.role !== "moderator") return "forbidden";
  return await cardsRepository.remove(id) ? "deleted" : "not-found";
}

export async function setDone(id: number, isDone: boolean) {
  return cardsRepository.setDone(id, isDone);
}
