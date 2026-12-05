import * as cardsRepository from "../repositories/cards.repository.ts";

// Временно, до темы 6: пока входа нет, все карточки создаёт один и тот же пользователь.
// Это id пользователя из seed.sql — после npm run db:reset он всегда равен 1.
const CURRENT_USER_ID = 1;

export async function getAll(hideDone = false) {
  return cardsRepository.getAll(hideDone);
}

export async function create(title: string) {
  return cardsRepository.create(title, CURRENT_USER_ID);
}

export async function remove(id: number) {
  return cardsRepository.remove(id);
}

export async function setDone(id: number, isDone: boolean) {
  return cardsRepository.setDone(id, isDone);
}
