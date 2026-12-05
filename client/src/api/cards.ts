import type { Card } from "../types/card";

export async function fetchCards(hideDone = false): Promise<Card[]> {
  const response = await fetch(`/api/cards?hideDone=${hideDone}`);
  if (!response.ok) throw new Error("Не удалось загрузить карточки");
  return response.json();
}

export async function createCard(title: string): Promise<Card> {
  const response = await fetch("/api/cards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, isDone: false, isUrgent: false }),
  });
  if (!response.ok) throw new Error("Не удалось создать карточку");
  return response.json();
}

export async function deleteCard(id: Card["id"]): Promise<void> {
  const response = await fetch(`/api/cards/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Не удалось удалить карточку. Попробуйте ещё раз.");
}

export async function setCardDone({ id, isDone }: { id: Card["id"]; isDone: boolean }): Promise<Card> {
  const response = await fetch(`/api/cards/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isDone }),
  });
  if (!response.ok) throw new Error("Не удалось изменить отметку");
  return response.json();
}
